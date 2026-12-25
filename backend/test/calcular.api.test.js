import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { crearApp } from '../src/app.js'

const SESION = '3f0c1d52-7a8e-4b7e-9c55-0d6f5b2a9e11'
// Sin registro configurado: el cálculo funciona igual y avisa que no quedó registrado.
const app = crearApp()
const enviar = (cuerpo) => request(app).post('/api/calcular').set('X-Sesion-Id', SESION).send(cuerpo)

describe('POST /api/calcular', () => {
  it('responde 200 con el resultado como texto', async () => {
    const respuesta = await enviar({ expresion: '2 + 3 * 4', modoAngular: 'DEG' })
    expect(respuesta.status).toBe(200)
    expect(respuesta.body).toEqual({ resultado: '14', registrado: false })
  })

  it('usa DEG si no viene el modo y respeta RAD', async () => {
    expect((await enviar({ expresion: 'sin(90)' })).body.resultado).toBe('1')
    expect((await enviar({ expresion: 'sin(pi/2)', modoAngular: 'RAD' })).body.resultado).toBe('1')
  })

  it.each([
    ['5 / 0', 'DIVISION_POR_CERO'],
    ['sqrt(-4)', 'FUERA_DE_DOMINIO'],
    ['10^1000', 'RESULTADO_FUERA_DE_RANGO'],
    ['2 + * 3', 'EXPRESION_INVALIDA'],
  ])('responde 422 para %s con código %s', async (expresion, codigo) => {
    const respuesta = await enviar({ expresion })
    expect(respuesta.status).toBe(422)
    expect(respuesta.body).toEqual({
      error: { codigo, mensaje: expect.stringMatching(/\S/) },
      registrado: false,
    })
  })

  it.each([
    ['sin expresion', {}],
    ['expresion vacía', { expresion: '' }],
    ['expresion solo con espacios', { expresion: '   ' }],
    ['expresion que no es texto', { expresion: 5 }],
    ['expresion nula', { expresion: null }],
    ['expresion de 201 caracteres', { expresion: '1'.repeat(201) }],
    ['modo GRAD', { expresion: '1', modoAngular: 'GRAD' }],
    ['modo nulo', { expresion: '1', modoAngular: null }],
    ['cuerpo que es una lista', []],
    ['petición sin cuerpo', undefined],
  ])('responde 400 PETICION_INVALIDA: %s', async (_caso, cuerpo) => {
    const respuesta = await enviar(cuerpo)
    expect(respuesta.status).toBe(400)
    expect(respuesta.body.error.codigo).toBe('PETICION_INVALIDA')
    expect(respuesta.body.error.mensaje).toMatch(/\S/)
  })

  it('acepta exactamente 200 caracteres', async () => {
    const respuesta = await enviar({ expresion: `1${'+1'.repeat(99)} ` })
    expect(respuesta.status).toBe(200)
    expect(respuesta.body.resultado).toBe('100')
  })

  it('responde 400 en JSON si el cuerpo está mal formado', async () => {
    const respuesta = await request(app)
      .post('/api/calcular')
      .set('X-Sesion-Id', SESION)
      .set('Content-Type', 'application/json')
      .send('{"expresion": ')
    expect(respuesta.status).toBe(400)
    expect(respuesta.body.error.codigo).toBe('PETICION_INVALIDA')
  })

  it('rechaza intentos de inyección y sigue respondiendo', async () => {
    for (const expresion of ['process.exit()', 'import("fs")']) {
      const respuesta = await enviar({ expresion })
      expect(respuesta.status).toBe(422)
      expect(respuesta.body.error.codigo).toBe('EXPRESION_INVALIDA')
    }
    expect((await enviar({ expresion: '1 + 1' })).body.resultado).toBe('2')
  })

  it('responde 404 en JSON para rutas que no existen', async () => {
    const respuesta = await request(app).get('/api/otra')
    expect(respuesta.status).toBe(404)
    expect(respuesta.body.error.codigo).toBe('RUTA_NO_ENCONTRADA')
  })
})
