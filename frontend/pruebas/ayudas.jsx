import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from '../src/App.jsx'
import { simularApi } from './apiSimulada.js'

export const expresion = () => screen.getByTestId('expresion').textContent
export const resultado = () => screen.getByTestId('resultado')
export const boton = (nombre) => screen.getByRole('button', { name: nombre })

export async function pulsar(usuario, ...nombres) {
  for (const nombre of nombres) await usuario.click(boton(nombre))
}

export function montar(resultados, rutas) {
  const api = simularApi(resultados, rutas)
  render(<App />)
  return { api, usuario: userEvent.setup() }
}
