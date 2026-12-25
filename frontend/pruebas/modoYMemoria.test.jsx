import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expresion, montar, pulsar, resultado } from './ayudas.jsx'

describe('Modo angular', () => {
  it('usa DEG por defecto', async () => {
    const { api, usuario } = montar({ 'sin(90)': '1' })
    expect(screen.getByTestId('indicador-modo')).toHaveTextContent('DEG')
    await pulsar(usuario, 'sin', '9', '0', ')', '=')
    await waitFor(() => expect(resultado()).toHaveTextContent('1'))
    expect(api.calculos()).toEqual([{ expresion: 'sin(90)', modoAngular: 'DEG' }])
  })

  it('Cambio a radianes: sin(π÷2) es 1', async () => {
    const { api, usuario } = montar({ 'sin(pi/2)': '1' })
    await pulsar(usuario, 'RAD', 'sin', 'π', '÷', '2', ')', '=')
    await waitFor(() => expect(resultado()).toHaveTextContent('1'))
    expect(screen.getByTestId('indicador-modo')).toHaveTextContent('RAD')
    expect(api.calculos()).toEqual([{ expresion: 'sin(pi/2)', modoAngular: 'RAD' }])
  })
})

describe('Memoria', () => {
  it('Guardar y recuperar: 5×5 MS C MR + 1 = 26', async () => {
    const { usuario } = montar({ '5*5': '25', '25+1': '26' })
    await pulsar(usuario, '5', '×', '5', '=')
    await waitFor(() => expect(resultado()).toHaveTextContent('25'))
    expect(screen.queryByTestId('indicador-memoria')).not.toBeInTheDocument()
    await pulsar(usuario, 'MS')
    expect(screen.getByTestId('indicador-memoria')).toBeVisible()
    await pulsar(usuario, 'C', 'MR', '+', '1', '=')
    await waitFor(() => expect(resultado()).toHaveTextContent('26'))
  })

  it('M+ suma a la memoria y MC la limpia', async () => {
    const { usuario } = montar({ 0.1: '0.1', 0.2: '0.2' })
    await pulsar(usuario, '0', '.', '1', '=')
    await waitFor(() => expect(resultado()).toHaveTextContent('0.1'))
    await pulsar(usuario, 'M+', '0', '.', '2', '=')
    await waitFor(() => expect(resultado()).toHaveTextContent('0.2'))
    await pulsar(usuario, 'M+', 'C', 'MR')
    expect(expresion()).toBe('0.3')
    await pulsar(usuario, 'MC')
    expect(screen.queryByTestId('indicador-memoria')).not.toBeInTheDocument()
  })
})
