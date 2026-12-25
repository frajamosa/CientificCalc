import { fireEvent, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { boton, expresion, montar, pulsar, resultado } from './ayudas.jsx'

describe('Uso con teclado', () => {
  it('Cálculo con teclado: 7*6 y Enter', async () => {
    const { usuario } = montar({ '7*6': '42' })
    await usuario.keyboard('7*6{Enter}')
    await waitFor(() => expect(resultado()).toHaveTextContent('42'))
    expect(expresion()).toBe('7×6')
  })

  it('acepta todos los caracteres y descarta los demás', async () => {
    const { usuario } = montar()
    await usuario.keyboard('(1.5+2)/3-4^2ax$')
    expect(expresion()).toBe('(1.5+2)÷3-4^2')
    await usuario.keyboard('{Backspace}')
    expect(expresion()).toBe('(1.5+2)÷3-4^')
    await usuario.keyboard('{Escape}')
    expect(expresion()).toBe('')
  })

  it('Enter calcula sin volver a pulsar el botón enfocado', async () => {
    const { api, usuario } = montar({ '2+3': '5' })
    await pulsar(usuario, '2', '+', '3')
    expect(boton('3')).toHaveFocus()
    await usuario.keyboard('{Enter}')
    await waitFor(() => expect(resultado()).toHaveTextContent('5'))
    expect(expresion()).toBe('2+3')
    expect(api.calculos()).toHaveLength(1)
  })

  it('no captura los atajos del navegador', () => {
    montar()
    fireEvent.keyDown(window, { key: '0', ctrlKey: true })
    expect(expresion()).toBe('')
  })

  it('acepta ^ cuando el teclado lo entrega como tecla muerta', () => {
    montar()
    fireEvent.keyDown(window, { key: '5' })
    fireEvent.keyDown(window, { key: 'Dead' })
    // Al pulsar 2, el sistema entrega primero el ^ pendiente y luego el 2.
    fireEvent.keyDown(window, { key: '2' })
    fireEvent.keyPress(window, { key: '^', charCode: 94 })
    fireEvent.keyPress(window, { key: '2', charCode: 50 })
    expect(expresion()).toBe('5^2')
  })
})
