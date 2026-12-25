import { act, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { json } from './apiSimulada.js'
import { expresion, montar, pulsar, resultado } from './ayudas.jsx'

describe('Mientras se espera a la API', () => {
  function respuestaPendiente() {
    let responder
    const promesa = new Promise((resolver) => { responder = resolver })
    return { promesa, responder: (valor) => act(async () => responder(json(200, { resultado: valor, registrado: true }))) }
  }

  it('aplica en orden las teclas pulsadas antes de la respuesta', async () => {
    const pendiente = respuestaPendiente()
    const { usuario } = montar({ '5*5': () => pendiente.promesa, '25+1': '26' })
    await pulsar(usuario, '5', '×', '5', '=', 'MS', '+', '1', '=')
    await pendiente.responder('25')
    await waitFor(() => expect(resultado()).toHaveTextContent('26'))
    expect(screen.getByTitle('Memoria: 25')).toBeVisible()
  })

  it('C cancela el cálculo y descarta su respuesta', async () => {
    const pendiente = respuestaPendiente()
    const { usuario } = montar({ '5*5': () => pendiente.promesa })
    await pulsar(usuario, '5', '×', '5', '=', '1', 'C', '9')
    await pendiente.responder('25')
    expect(expresion()).toBe('9')
    expect(resultado()).toBeEmptyDOMElement()
  })

  it('C no descarta un MS pedido antes de la respuesta', async () => {
    const pendiente = respuestaPendiente()
    const { usuario } = montar({ '5*5': () => pendiente.promesa, '25+1': '26' })
    await pulsar(usuario, '5', '×', '5', '=', 'MS', 'C', 'MR', '+', '1', '=')
    await pendiente.responder('25')
    await waitFor(() => expect(resultado()).toHaveTextContent('26'))
  })
})
