import request from 'supertest'
import { describe, expect, it, vi } from 'vitest'
import { crearApp } from '../src/app.js'

const SESION = '3f0c1d52-7a8e-4b7e-9c55-0d6f5b2a9e11'

function preparar() {
  const registro = { registrar: vi.fn(async () => {}) }
  const app = crearApp({ registro })
  const enviar = (cuerpo) => request(app).post('/api/acciones').set('X-Sesion-Id', SESION).send(cuerpo)
  return { registro, enviar }
}

describe('POST /api/acciones con CAMBIO_MODO (criterio C8)', () => {
  it.each(['DEG', 'RAD'])('registra el cambio a %s', async (detalle) => {
    const { registro, enviar } = preparar()
    const respuesta = await enviar({ tipo: 'CAMBIO_MODO', detalle })
    expect(respuesta.status).toBe(201)
    expect(registro.registrar.mock.calls).toEqual([[{ sesionId: SESION, tipo: 'CAMBIO_MODO', detalle }]])
  })

  it.each([
    ['sin detalle', {}],
    ['solo con modoAngular', { modoAngular: 'RAD' }],
    ['detalle vacío', { detalle: '' }],
    ['detalle GRAD', { detalle: 'GRAD' }],
    ['detalle en minúsculas', { detalle: 'deg' }],
  ])('responde 400 y no registra: %s', async (_caso, resto) => {
    const { registro, enviar } = preparar()
    const respuesta = await enviar({ tipo: 'CAMBIO_MODO', ...resto })
    expect(respuesta.status).toBe(400)
    expect(respuesta.body.error.codigo).toBe('PETICION_INVALIDA')
    expect(registro.registrar).not.toHaveBeenCalled()
  })

  it('las demás acciones siguen aceptando cualquier detalle o ninguno', async () => {
    const { enviar } = preparar()
    expect((await enviar({ tipo: 'MEMORIA_GUARDAR', detalle: '25' })).status).toBe(201)
    expect((await enviar({ tipo: 'LIMPIAR' })).status).toBe(201)
  })
})
