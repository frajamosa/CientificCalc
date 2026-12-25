import { act, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { json } from './apiSimulada.js'
import { expresion, montar, pulsar, resultado } from './ayudas.jsx'

const panel = () => screen.getByRole('region', { name: 'Historial' })
const entradas = () => within(panel()).queryAllByRole('listitem').map((entrada) => entrada.textContent)

/** Monta la calculadora con una API que guarda lo que recibe, como el backend real. */
function montarConHistorial(resultados) {
  const guardadas = []
  const guardar = (datos) => guardadas.unshift({
    id: String(guardadas.length + 1),
    expresion: null, resultado: null, error: null, detalle: null, modoAngular: 'DEG',
    creadoEn: new Date(2026, 11, 25, 15, 4, 5).toISOString(),
    ...datos,
  })
  const montada = montar({}, {
    '/api/calcular': ({ expresion: calculada, modoAngular }) => {
      const valor = resultados[calculada]
      if (valor.error) {
        guardar({ tipo: 'CALCULO', expresion: calculada, modoAngular, error: valor.error })
        return json(422, { error: { codigo: valor.error, mensaje: 'Mensaje de la API' }, registrado: true })
      }
      guardar({ tipo: 'CALCULO', expresion: calculada, modoAngular, resultado: valor })
      return json(200, { resultado: valor, registrado: true })
    },
    '/api/acciones': (accion) => {
      guardar(accion)
      return json(201, { registrado: true })
    },
    '/api/historial': () => json(200, { acciones: [...guardadas] }),
  })
  return montada
}

describe('Panel de historial', () => {
  it('Historial actualizado: 1+1 y luego 2×3, con 2×3 primero', async () => {
    const { usuario } = montarConHistorial({ '1+1': '2', '2*3': '6' })
    await pulsar(usuario, '1', '+', '1', '=')
    await waitFor(() => expect(entradas()).toHaveLength(1))
    await pulsar(usuario, '2', '×', '3', '=')
    await waitFor(() => expect(entradas()).toHaveLength(2))
    expect(entradas()[0]).toMatch(/Cálculo.*15:04:05.*2×3= 6/)
    expect(entradas()[1]).toMatch(/Cálculo.*15:04:05.*1\+1= 2/)
  })

  it('Reutilizar una entrada: copia la expresión, lista para editar, y lo registra', async () => {
    const { api, usuario } = montarConHistorial({ '1+1': '2', '2*3': '6', '1+12': '13' })
    await pulsar(usuario, '1', '+', '1', '=')
    await waitFor(() => expect(entradas()).toHaveLength(1))
    await pulsar(usuario, '2', '×', '3', '=')
    await waitFor(() => expect(entradas()).toHaveLength(2))

    await usuario.click(within(panel()).getByRole('button', { name: /1\+1/ }))
    expect(expresion()).toBe('1+1')
    await waitFor(() => expect(entradas()[0]).toMatch(/Reutilizar cálculo.*1\+1/))
    expect(api.en('/api/acciones')[0].cuerpo).toEqual({
      tipo: 'HISTORIAL_REUTILIZAR', detalle: '1+1', modoAngular: 'DEG',
    })

    await pulsar(usuario, '2', '=')
    await waitFor(() => expect(resultado()).toHaveTextContent('13'))
  })

  it('muestra los errores y las demás acciones, que no se pueden reutilizar', async () => {
    const { usuario } = montarConHistorial({ '5/0': { error: 'DIVISION_POR_CERO' } })
    await pulsar(usuario, '5', '÷', '0', '=')
    await waitFor(() => expect(entradas()).toHaveLength(1))
    expect(entradas()[0]).toMatch(/5÷0División por cero/)
    await pulsar(usuario, 'RAD', 'C')
    await waitFor(() => expect(entradas()).toHaveLength(3))
    expect(entradas()[0]).toMatch(/Limpiar todo/)
    expect(entradas()[1]).toMatch(/Cambio de modo.*RAD/)
    expect(within(panel()).getAllByRole('button')).toHaveLength(1)
  })

  it('avisa si no está disponible, sin afectar los cálculos', async () => {
    const { usuario } = montar({ '1+1': '2' }, {
      '/api/historial': () => json(503, { error: { codigo: 'REGISTRO_NO_DISPONIBLE', mensaje: 'x' } }),
    })
    expect(await within(panel()).findByText('El historial no está disponible en este momento.')).toBeVisible()
    await pulsar(usuario, '1', '+', '1', '=')
    await waitFor(() => expect(resultado()).toHaveTextContent('2'))
  })

  it('una respuesta atrasada no reemplaza a una más nueva', async () => {
    const responder = []
    const { usuario } = montar({ '1+1': '2' }, {
      '/api/historial': () => new Promise((resolver) => { responder.push(resolver) }),
    })
    await pulsar(usuario, '1', '+', '1', '=')
    await waitFor(() => expect(responder).toHaveLength(2))
    const calculo = {
      id: '1', tipo: 'CALCULO', expresion: '1+1', resultado: '2', error: null, detalle: null,
      modoAngular: 'DEG', creadoEn: new Date().toISOString(),
    }
    await act(async () => responder[1](json(200, { acciones: [calculo] })))
    await act(async () => responder[0](json(200, { acciones: [] })))
    expect(entradas()).toHaveLength(1)
  })
})
