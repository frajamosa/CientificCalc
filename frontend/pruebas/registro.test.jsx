import { act, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { App } from '../src/App.jsx'
import { json } from './apiSimulada.js'
import { expresion, montar, pulsar, resultado } from './ayudas.jsx'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
const acciones = (api) => api.en('/api/acciones').map(({ cuerpo }) => cuerpo)

describe('Sesión', () => {
  it('envía el mismo UUID en todas las llamadas y lo conserva al recargar', async () => {
    const { api, usuario } = montar({ '1+1': '2' })
    await pulsar(usuario, '1', '+', '1', '=')
    await waitFor(() => expect(resultado()).toHaveTextContent('2'))
    await pulsar(usuario, 'C')
    await waitFor(() => expect(acciones(api)).toHaveLength(1))
    render(<App />)
    await waitFor(() => expect(api.en('/api/historial').length).toBeGreaterThanOrEqual(4))

    const sesiones = new Set(api.llamadas.map(({ encabezados }) => encabezados.get('X-Sesion-Id')))
    expect(sesiones.size).toBe(1)
    expect([...sesiones][0]).toMatch(UUID)
  })
})

describe('Registro de las acciones de la interfaz', () => {
  it('Limpiar queda registrado', async () => {
    const { api, usuario } = montar()
    await pulsar(usuario, '7', 'C')
    expect(expresion()).toBe('')
    await waitFor(() => expect(acciones(api)).toEqual([{ tipo: 'LIMPIAR', modoAngular: 'DEG' }]))
  })

  it('registra cada tipo de acción, en orden y con su detalle', async () => {
    const { api, usuario } = montar({ '5*5': '25' })
    await pulsar(usuario, '5', '×', '5', '=')
    await waitFor(() => expect(resultado()).toHaveTextContent('25'))
    await pulsar(usuario, 'MS', 'M+', 'MR', 'MC', '⌫', 'RAD', 'C')
    await waitFor(() => expect(acciones(api)).toEqual([
      { tipo: 'MEMORIA_GUARDAR', detalle: '25', modoAngular: 'DEG' },
      { tipo: 'MEMORIA_SUMAR', detalle: '25', modoAngular: 'DEG' },
      { tipo: 'MEMORIA_RECUPERAR', detalle: '50', modoAngular: 'DEG' },
      { tipo: 'MEMORIA_LIMPIAR', modoAngular: 'DEG' },
      { tipo: 'BORRAR', modoAngular: 'DEG' },
      { tipo: 'CAMBIO_MODO', detalle: 'RAD', modoAngular: 'RAD' },
      { tipo: 'LIMPIAR', modoAngular: 'RAD' },
    ]))
  })

  it('registra también Backspace y Escape', async () => {
    const { api, usuario } = montar()
    await usuario.keyboard('12{Backspace}{Escape}')
    await waitFor(() => expect(acciones(api).map(({ tipo }) => tipo)).toEqual(['BORRAR', 'LIMPIAR']))
  })

  it('no registra los cálculos ni las teclas que no tuvieron efecto', async () => {
    const { api, usuario } = montar({ '1+1': '2' })
    await pulsar(usuario, 'MS', 'M+', 'MR', 'MC', 'DEG', '1', '+', '1', '=')
    await waitFor(() => expect(resultado()).toHaveTextContent('2'))
    expect(acciones(api)).toEqual([])
  })

  it.each([
    ['la red falla', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['la base no está disponible', () => json(503, { error: { codigo: 'REGISTRO_NO_DISPONIBLE', mensaje: 'x' } })],
    ['el registro no responde nunca', () => new Promise(() => {})],
  ])('la acción ocurre aunque falle su registro: %s', async (_caso, respuesta) => {
    const { usuario } = montar({ '1+1': '2' }, { '/api/acciones': respuesta })
    await pulsar(usuario, '7', 'C', 'RAD', '1', '+', '1', '=')
    await waitFor(() => expect(resultado()).toHaveTextContent('2'))
    expect(screen.getByTestId('indicador-modo')).toHaveTextContent('RAD')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('un cálculo se envía después de los registros pendientes', async () => {
    let responder
    const { api, usuario } = montar({ '1+1': '2' }, {
      '/api/acciones': () => new Promise((resolver) => { responder = resolver }),
    })
    await pulsar(usuario, 'C', '1', '+', '1', '=')
    expect(api.calculos()).toEqual([])
    await act(async () => responder(json(201, { registrado: true })))
    await waitFor(() => expect(resultado()).toHaveTextContent('2'))
    expect(api.calculos()).toHaveLength(1)
  })

  it('lo pulsado antes de C durante un cálculo también se aplica y se registra', async () => {
    let responder
    const { api, usuario } = montar({ '5*5': () => new Promise((resolver) => { responder = resolver }) })
    await pulsar(usuario, '5', '×', '5', '=', '⌫', 'RAD', 'C')
    expect(screen.getByTestId('indicador-modo')).toHaveTextContent('RAD')
    await waitFor(() =>
      expect(acciones(api).map(({ tipo }) => tipo)).toEqual(['BORRAR', 'CAMBIO_MODO', 'LIMPIAR']))
    await act(async () => responder(json(200, { resultado: '25', registrado: true })))
    expect(resultado()).toBeEmptyDOMElement()
  })
})
