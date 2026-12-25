/*
 * Pruebas contra la base real (variables PG*, ver .env.example). Se ejecutan con
 * `npm run test:integracion`. Cada prueba usa sesiones propias y al final borra sus filas.
 */
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { connect, createServer } from 'node:net'
import pg from 'pg'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { crearApp } from '../src/app.js'
import { crearRegistro } from '../src/registro.js'

const sesiones = []
const nuevaSesion = () => {
  const id = randomUUID()
  sesiones.push(id)
  return id
}

let base
let registro
let app
beforeAll(async () => {
  base = new pg.Pool({ connectionTimeoutMillis: 2000 })
  await base.query('SELECT 1 FROM accion_log LIMIT 1')
  registro = crearRegistro()
  app = crearApp({ registro })
})
afterAll(async () => {
  await base.query('DELETE FROM accion_log WHERE sesion_id = ANY($1::uuid[])', [sesiones])
  await Promise.all([base.end(), registro.cerrar()])
})

const calcular = (sesion, expresion, aplicacion = app) =>
  request(aplicacion).post('/api/calcular').set('X-Sesion-Id', sesion).send({ expresion })
const accion = (sesion, cuerpo) =>
  request(app).post('/api/acciones').set('X-Sesion-Id', sesion).send(cuerpo)
const historial = (sesion, consulta = '') =>
  request(app).get(`/api/historial${consulta}`).set('X-Sesion-Id', sesion)
const filasDe = async (sesion) =>
  (await base.query('SELECT * FROM accion_log WHERE sesion_id = $1 ORDER BY id', [sesion])).rows

describe('registro en la base real', () => {
  it('guarda un cálculo exitoso y uno con error', async () => {
    const sesion = nuevaSesion()
    expect((await calcular(sesion, '2+2')).body).toEqual({ resultado: '4', registrado: true })
    expect((await calcular(sesion, '5/0')).body.registrado).toBe(true)
    expect(await filasDe(sesion)).toMatchObject([
      { tipo: 'CALCULO', expresion: '2+2', resultado: '4', error: null, modo_angular: 'DEG', sesion_id: sesion },
      { tipo: 'CALCULO', expresion: '5/0', resultado: null, error: 'DIVISION_POR_CERO', modo_angular: 'DEG' },
    ])
  })

  it('guarda como texto una expresión con intento de inyección SQL', async () => {
    const sesion = nuevaSesion()
    const expresion = "1'); DROP TABLE accion_log; --"
    expect((await calcular(sesion, expresion)).body.registrado).toBe(true)
    expect(await filasDe(sesion)).toMatchObject([{ expresion, error: 'EXPRESION_INVALIDA' }])
  })

  it('guarda todos los tipos de acción que acepta la API', async () => {
    const sesion = nuevaSesion()
    const tipos = [
      'LIMPIAR', 'BORRAR', 'CAMBIO_MODO', 'MEMORIA_GUARDAR', 'MEMORIA_SUMAR', 'MEMORIA_RECUPERAR',
      'MEMORIA_LIMPIAR', 'HISTORIAL_REUTILIZAR',
    ]
    for (const tipo of tipos) {
      expect((await accion(sesion, { tipo, detalle: 'RAD', modoAngular: 'RAD' })).status).toBe(201)
    }
    const filas = await filasDe(sesion)
    expect(filas.map((fila) => fila.tipo)).toEqual(tipos)
    expect(filas[2]).toMatchObject({ detalle: 'RAD', modo_angular: 'RAD', expresion: null, resultado: null, error: null })
  })

  it('no inserta nada con un tipo no permitido', async () => {
    const sesion = nuevaSesion()
    expect((await accion(sesion, { tipo: 'OTRA_COSA' })).status).toBe(400)
    expect(await filasDe(sesion)).toEqual([])
  })
})

describe('historial en la base real', () => {
  it('devuelve solo las acciones de la sesión, la más reciente primero', async () => {
    const [una, otra] = [nuevaSesion(), nuevaSesion()]
    for (const [sesion, expresion] of [[una, '1+1'], [otra, '7+7'], [una, '2+2'], [otra, '8+8'], [una, '5/0']]) {
      await calcular(sesion, expresion)
    }
    const { status, body } = await historial(una)
    expect(status).toBe(200)
    expect(body.acciones.map((a) => a.expresion)).toEqual(['5/0', '2+2', '1+1'])
    expect(body.acciones[0]).toEqual({
      id: expect.any(Number), tipo: 'CALCULO', expresion: '5/0', resultado: null, error: 'DIVISION_POR_CERO',
      modoAngular: 'DEG', detalle: null, creadoEn: expect.stringMatching(/^\d{4}-\d\d-\d\dT[\d:.]+Z$/),
    })
  })

  it('entrega 20 por defecto y respeta el límite pedido', async () => {
    const sesion = nuevaSesion()
    await base.query(
      `INSERT INTO accion_log (sesion_id, tipo) SELECT $1, 'LIMPIAR' FROM generate_series(1, 105)`,
      [sesion],
    )
    const largos = await Promise.all(
      ['', '?limite=3', '?limite=100'].map(async (c) => (await historial(sesion, c)).body.acciones.length),
    )
    expect(largos).toEqual([20, 3, 100])
  })

  it('una sesión sin acciones recibe una lista vacía', async () => {
    expect((await historial(nuevaSesion())).body).toEqual({ acciones: [] })
  })
})

describe('corte de la base en pleno uso', () => {
  it('sigue calculando durante el corte y vuelve a registrar cuando la base regresa', async () => {
    const avisos = vi.spyOn(console, 'error').mockImplementation(() => {})
    // Un intermediario entre la API y la base permite cortar la conexión sin tocar el contenedor.
    const abiertas = new Set()
    const intermediario = createServer((cliente) => {
      const destino = connect(Number(process.env.PGPORT ?? 5432), process.env.PGHOST ?? '127.0.0.1')
      for (const s of [cliente, destino]) abiertas.add(s.on('error', () => {}))
      cliente.pipe(destino).pipe(cliente)
    }).listen(0, '127.0.0.1')
    await once(intermediario, 'listening')
    const { port } = intermediario.address()
    const conCorte = crearRegistro({ host: '127.0.0.1', port })
    const aplicacion = crearApp({ registro: conCorte })
    const sesion = nuevaSesion()
    try {
      expect((await calcular(sesion, '1+1', aplicacion)).body.registrado).toBe(true)

      const cerrado = once(intermediario, 'close')
      intermediario.close()
      abiertas.forEach((s) => s.destroy())
      await cerrado
      expect((await calcular(sesion, '2+2', aplicacion)).body).toEqual({ resultado: '4', registrado: false })

      intermediario.listen(port, '127.0.0.1')
      await once(intermediario, 'listening')
      expect((await calcular(sesion, '3+3', aplicacion)).body).toEqual({ resultado: '6', registrado: true })
      expect((await filasDe(sesion)).map((f) => f.expresion)).toEqual(['1+1', '3+3'])
    } finally {
      await conCorte.cerrar()
      abiertas.forEach((s) => s.destroy())
      intermediario.close()
      avisos.mockRestore()
    }
  })
})
