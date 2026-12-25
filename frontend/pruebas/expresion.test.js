import { describe, expect, it } from 'vitest'
import { aExpresionApi, borrarUltimo, comoOperando, sumar } from '../src/logica/expresion.js'

describe('aExpresionApi', () => {
  it.each([
    ['5÷0', '5/0'],
    ['2×3', '2*3'],
    ['√(16)', 'sqrt(16)'],
    ['sin(π÷2)', 'sin(pi/2)'],
    ['asin(1)+ln(e)', 'asin(1)+ln(e)'],
    ['exp(1.5)-5!', 'exp(1.5)-5!'],
    // Sin separar, el evaluador leería el número 2e+3 = 2000.
    ['2e+3', '2 e+3'],
    ['2π', '2 pi'],
    ['πe', 'pi e'],
  ])('traduce %s a %s', (visible, api) => {
    expect(aExpresionApi(visible)).toBe(api)
  })
})

describe('borrarUltimo', () => {
  it.each([
    ['12', '1'],
    ['2+asin(', '2+'],
    ['√(', ''],
    ['(', ''],
    ['', ''],
  ])('de %j deja %j', (antes, despues) => {
    expect(borrarUltimo(antes)).toBe(despues)
  })
})

describe('comoOperando', () => {
  it.each([
    ['25', '25'],
    ['-5', '(-5)'],
    ['1e+21', '(1×10^21)'],
    ['-1.5e-7', '(-1.5×10^(-7))'],
  ])('convierte %s en %s', (valor, texto) => {
    expect(comoOperando(valor)).toBe(texto)
  })
})

it('suma sin errores de coma flotante visibles', () => {
  expect(sumar('0.1', '0.2')).toBe('0.3')
})
