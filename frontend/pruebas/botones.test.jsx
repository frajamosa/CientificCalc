import { waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { boton, expresion, montar, pulsar, resultado } from './ayudas.jsx'

describe('Teclado y pantalla', () => {
  it('muestra todos los botones de la especificación', () => {
    montar()
    const nombres = [
      ...'0123456789', '.', '+', '-', '×', '÷', '^', '(', ')', 'sin', 'cos', 'tan', 'asin', 'acos',
      'atan', 'log', 'ln', '√', 'abs', 'exp', '!', 'π', 'e', '=', 'C', '⌫', 'MS', 'M+', 'MR', 'MC',
    ]
    for (const nombre of nombres) expect(boton(nombre)).toBeVisible()
  })

  it('Cálculo con botones: 2 + 3 = 5', async () => {
    const { usuario } = montar({ '2+3': '5' })
    await pulsar(usuario, '2', '+', '3', '=')
    await waitFor(() => expect(resultado()).toHaveTextContent(/^5$/))
    expect(expresion()).toBe('2+3')
  })

  it('Función científica: √ 1 6 ) = 4', async () => {
    const { usuario } = montar({ 'sqrt(16)': '4' })
    await pulsar(usuario, '√', '1', '6', ')', '=')
    await waitFor(() => expect(resultado()).toHaveTextContent(/^4$/))
  })

  it('C limpia todo y ⌫ borra el último elemento', async () => {
    const { usuario } = montar({ '2+3': '5' })
    await pulsar(usuario, '2', '+', '3', '=')
    await waitFor(() => expect(resultado()).toHaveTextContent('5'))
    await pulsar(usuario, 'C')
    expect(expresion()).toBe('')
    expect(resultado()).toBeEmptyDOMElement()
    await pulsar(usuario, '7', 'sin', '⌫')
    expect(expresion()).toBe('7')
  })

  it('no llama a la API con la expresión vacía', async () => {
    const { api, usuario } = montar()
    await pulsar(usuario, '=')
    expect(api.calculos()).toEqual([])
  })

  it('tras un resultado, un dígito empieza otra expresión y un operador continúa', async () => {
    const { usuario } = montar({ '1-6': '-5', '(-5)^2': '25' })
    await pulsar(usuario, '1', '-', '6', '=')
    await waitFor(() => expect(resultado()).toHaveTextContent('-5'))
    await pulsar(usuario, '^', '2', '=')
    await waitFor(() => expect(resultado()).toHaveTextContent('25'))
    expect(expresion()).toBe('(-5)^2')
    await pulsar(usuario, '8')
    expect(expresion()).toBe('8')
  })
})
