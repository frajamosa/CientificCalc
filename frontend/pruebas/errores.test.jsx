import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { json } from './apiSimulada.js'
import { expresion, montar, pulsar, resultado } from './ayudas.jsx'

describe('Mensajes de error', () => {
  const MENSAJE = 'No se puede dividir por cero.'
  const SIN_CONEXION = 'No se pudo conectar con el servidor. Intenta de nuevo.'

  it('División por cero: muestra el mensaje y conserva la expresión para editar', async () => {
    const { usuario } = montar({
      '5/0': () => json(422, { error: { codigo: 'DIVISION_POR_CERO', mensaje: MENSAJE }, registrado: true }),
    })
    await pulsar(usuario, '5', '÷', '0', '=')
    expect(await screen.findByRole('alert')).toHaveTextContent(MENSAJE)
    expect(expresion()).toBe('5÷0')
    await pulsar(usuario, '⌫', '2')
    expect(expresion()).toBe('5÷2')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it.each([
    ['la red falla', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['el proxy responde 500 sin JSON', () => new Response('', { status: 500 })],
    ['la API responde 500 sin mensaje', () => json(500, {})],
  ])('Servidor caído: %s', async (_caso, respuesta) => {
    const { usuario } = montar({ '2+2': respuesta })
    await pulsar(usuario, '2', '+', '2', '=')
    expect(await screen.findByRole('alert')).toHaveTextContent(SIN_CONEXION)
    expect(expresion()).toBe('2+2')
  })

  it('avisa cuando el cálculo no quedó registrado', async () => {
    const { usuario } = montar({ '2+2': () => json(200, { resultado: '4', registrado: false }) })
    await pulsar(usuario, '2', '+', '2', '=')
    expect(await screen.findByText('El cálculo no quedó registrado')).toBeVisible()
    expect(resultado()).toHaveTextContent('4')
  })
})
