import { createServer } from 'node:net'
import { once } from 'node:events'
import request from 'supertest'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { crearApp } from '../src/app.js'
import { crearRegistro } from '../src/registro.js'

const SESION = '3f0c1d52-7a8e-4b7e-9c55-0d6f5b2a9e11'

/** Registro falso que recuerda lo que la API le pide guardar. */
function preparar() {
  const registro = { registrar: vi.fn(async () => {}), historial: vi.fn(async () => []) }
  const app = crearApp({ registro })
  return {
    registro,
    calcular: (cuerpo) => request(app).post('/api/calcular').set('X-Sesion-Id', SESION).send(cuerpo),
    accion: (cuerpo) => request(app).post('/api/acciones').set('X-Sesion-Id', SESION).send(cuerpo),
    historial: (consulta = '') => request(app).get(`/api/historial${consulta}`).set('X-Sesion-Id', SESION),
    app,
  }
}

describe('identificación de sesión', () => {
  const rutas = [
    ['post', '/api/calcular', { expresion: '1+1' }],
    ['post', '/api/acciones', { tipo: 'LIMPIAR' }],
    ['get', '/api/historial', undefined],
  ]
  const sesiones = [undefined, '', 'no-uuid', `${SESION}0`, `x${SESION}`]
  const casos = rutas.flatMap((ruta) => sesiones.map((sesion) => [...ruta, sesion]))

  it.each(casos)('%s %s (%o) con sesión %s responde 400 y no registra', async (metodo, ruta, cuerpo, sesion) => {
    const { app, registro } = preparar()
    const peticion = request(app)[metodo](ruta)
    if (sesion !== undefined) peticion.set('X-Sesion-Id', sesion)
    const respuesta = await peticion.send(cuerpo)
    expect(respuesta.status).toBe(400)
    expect(respuesta.body.error.codigo).toBe('SESION_INVALIDA')
    expect(registro.registrar).not.toHaveBeenCalled()
    expect(registro.historial).not.toHaveBeenCalled()
  })
})

describe('registro de cálculos', () => {
  it('registra un cálculo exitoso', async () => {
    const { calcular, registro } = preparar()
    const respuesta = await calcular({ expresion: '2+2', modoAngular: 'RAD' })
    expect(respuesta.status).toBe(200)
    expect(respuesta.body).toEqual({ resultado: '4', registrado: true })
    expect(registro.registrar.mock.calls).toEqual([
      [{ sesionId: SESION, tipo: 'CALCULO', expresion: '2+2', modoAngular: 'RAD', resultado: '4', error: undefined }],
    ])
  })

  it('registra un cálculo con error, sin resultado y con su código', async () => {
    const { calcular, registro } = preparar()
    const respuesta = await calcular({ expresion: '5/0' })
    expect(respuesta.status).toBe(422)
    expect(respuesta.body.registrado).toBe(true)
    expect(registro.registrar.mock.calls).toEqual([
      [{ sesionId: SESION, tipo: 'CALCULO', expresion: '5/0', modoAngular: 'DEG', resultado: undefined, error: 'DIVISION_POR_CERO' }],
    ])
  })

  it.each([[{}], [{ expresion: '1', modoAngular: 'GRAD' }], [{ expresion: '1\0' }]])(
    'no registra la petición inválida %j',
    async (cuerpo) => {
      const { calcular, registro } = preparar()
      expect((await calcular(cuerpo)).status).toBe(400)
      expect(registro.registrar).not.toHaveBeenCalled()
    },
  )
})

describe('POST /api/acciones', () => {
  it.each([
    'LIMPIAR', 'BORRAR', 'CAMBIO_MODO', 'MEMORIA_GUARDAR', 'MEMORIA_SUMAR', 'MEMORIA_RECUPERAR',
    'MEMORIA_LIMPIAR', 'HISTORIAL_REUTILIZAR',
  ])('registra %s', async (tipo) => {
    const { accion, registro } = preparar()
    const respuesta = await accion({ tipo, detalle: 'x'.repeat(200), modoAngular: 'RAD' })
    expect(respuesta.status).toBe(201)
    expect(respuesta.body).toEqual({ registrado: true })
    expect(registro.registrar.mock.calls).toEqual([
      [{ sesionId: SESION, tipo, detalle: 'x'.repeat(200), modoAngular: 'RAD' }],
    ])
  })

  it.each([
    ['tipo no permitido', { tipo: 'OTRA_COSA' }],
    ['tipo CALCULO', { tipo: 'CALCULO' }],
    ['sin tipo', {}],
    ['tipo que no es texto', { tipo: ['LIMPIAR'] }],
    ['detalle de 201 caracteres', { tipo: 'LIMPIAR', detalle: 'x'.repeat(201) }],
    ['detalle que no es texto', { tipo: 'LIMPIAR', detalle: 5 }],
    ['detalle con carácter nulo', { tipo: 'LIMPIAR', detalle: 'a\0b' }],
    ['modo GRAD', { tipo: 'LIMPIAR', modoAngular: 'GRAD' }],
    ['sin cuerpo', undefined],
  ])('responde 400 y no registra: %s', async (_caso, cuerpo) => {
    const { accion, registro } = preparar()
    const respuesta = await accion(cuerpo)
    expect(respuesta.status).toBe(400)
    expect(respuesta.body.error.codigo).toBe('PETICION_INVALIDA')
    expect(registro.registrar).not.toHaveBeenCalled()
  })
})

describe('GET /api/historial', () => {
  it.each([['', 20], ['?limite=1', 1], ['?limite=100', 100]])('con «%s» pide %i acciones de la sesión', async (consulta, limite) => {
    const { historial, registro } = preparar()
    const respuesta = await historial(consulta)
    expect(respuesta.status).toBe(200)
    expect(respuesta.body).toEqual({ acciones: [] })
    expect(registro.historial.mock.calls).toEqual([[SESION, limite]])
  })

  it.each(['500', '101', '0', '-1', '1.5', 'abc', '', '1&limite=2'])('responde 400 con limite=%s', async (limite) => {
    const { historial, registro } = preparar()
    const respuesta = await historial(`?limite=${limite}`)
    expect(respuesta.status).toBe(400)
    expect(respuesta.body.error.codigo).toBe('PETICION_INVALIDA')
    expect(registro.historial).not.toHaveBeenCalled()
  })
})

describe('base de datos no disponible', () => {
  const cierres = []
  afterEach(async () => {
    vi.restoreAllMocks()
    await Promise.all(cierres.splice(0).map((cerrar) => cerrar()))
  })

  async function escuchar(alConectar) {
    const servidor = createServer(alConectar).listen(0, '127.0.0.1')
    await once(servidor, 'listening')
    return servidor
  }

  /** Puerto que estuvo libre y donde ya nadie escucha: la conexión se rechaza. */
  async function puertoCerrado() {
    const servidor = await escuchar()
    const { port } = servidor.address()
    await new Promise((listo) => servidor.close(listo))
    return port
  }

  /** Puerto que acepta la conexión y nunca contesta: simula una base colgada. */
  async function puertoMudo() {
    const conexiones = []
    const servidor = await escuchar((conexion) => conexiones.push(conexion.on('error', () => {})))
    cierres.push(() => {
      conexiones.forEach((conexion) => conexion.destroy())
      return new Promise((listo) => servidor.close(listo))
    })
    return servidor.address().port
  }

  it.each([['rechaza la conexión', puertoCerrado], ['no contesta', puertoMudo]])(
    'sigue calculando si la base %s',
    async (_caso, obtenerPuerto) => {
      vi.spyOn(console, 'error').mockImplementation(() => {})
      const registro = crearRegistro({
        host: '127.0.0.1', port: await obtenerPuerto(), user: 'x', password: 'x', database: 'x',
        connectionTimeoutMillis: 200,
      })
      cierres.push(registro.cerrar)
      const app = crearApp({ registro })
      const con = (peticion) => peticion.set('X-Sesion-Id', SESION)

      const exito = await con(request(app).post('/api/calcular')).send({ expresion: '2+2' })
      expect([exito.status, exito.body]).toEqual([200, { resultado: '4', registrado: false }])

      const fallo = await con(request(app).post('/api/calcular')).send({ expresion: '5/0' })
      expect(fallo.status).toBe(422)
      expect(fallo.body).toMatchObject({ error: { codigo: 'DIVISION_POR_CERO' }, registrado: false })

      const accion = await con(request(app).post('/api/acciones')).send({ tipo: 'LIMPIAR' })
      expect([accion.status, accion.body.error.codigo]).toEqual([503, 'REGISTRO_NO_DISPONIBLE'])

      const historial = await con(request(app).get('/api/historial'))
      expect([historial.status, historial.body.error.codigo]).toEqual([503, 'REGISTRO_NO_DISPONIBLE'])
    },
  )
})
