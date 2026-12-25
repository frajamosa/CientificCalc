import { describe, expect, it } from 'vitest'
import { calcular } from '../src/calculo.js'

const redondear = (x) => String(Number(x.toPrecision(12)))
const codigoDe = (expresion, modo) => {
  try {
    return `sin error: ${calcular(expresion, modo)}`
  } catch (error) {
    return error.codigo ?? error
  }
}

describe('restas con números grandes', () => {
  it.each([
    ['1234567890123457-1234567890123456', '1'],
    ['2^52+1-2^52', '1'],
    ['9007199254740991-9007199254740990', '1'],
    ['1/(2^52+1-2^52)', '1'],
    ['2^53+2-2^53', '2'],
    ['2^60+256-2^60', '256'],
    ['2^53+sqrt(4)-2^53', '2'],
    ['2^53+log(100)-2^53', '2'],
    ['1234567890123457.5-1234567890123456.5', '1'],
    ['20!-19!*20', '0'],
    ['1^(10^300)', '1'],
    ['(-1)^(10^15+1)', '-1'],
  ])('%s = %s', (expresion, esperado) => {
    expect(calcular(expresion)).toBe(esperado)
  })
})

describe('ángulos grandes en radianes', () => {
  it.each([
    ['10^16', 1e16],
    ['0.1*10^17', 0.1 * 1e17],
    ['exp(40)', Math.exp(40)],
    ['123456789.123', 123456789.123],
    ['10^300', 1e300],
  ])('sin, cos y tan de %s', (expresion, x) => {
    expect(calcular(`sin(${expresion})`, 'RAD')).toBe(redondear(Math.sin(x)))
    expect(calcular(`cos(${expresion})`, 'RAD')).toBe(redondear(Math.cos(x)))
    expect(calcular(`tan(${expresion})`, 'RAD')).toBe(redondear(Math.sin(x) / Math.cos(x)))
  })
})

it('no convierte en 0 una suma cuyo error acumulado es enorme', () => {
  expect(calcular('tan(73.79*9865736961364746)+1', 'RAD')).toBe(redondear(Math.tan(73.79 * 9865736961364746) + 1))
})

describe('el ruido de coma flotante sigue sin verse', () => {
  it.each([
    ['0.1+0.2-0.3', 'DEG'],
    ['1.1*1.1-1.21', 'DEG'],
    ['sqrt(3)^2-3', 'DEG'],
    ['sqrt(10)^2-10', 'DEG'],
    ['1/3*3-1', 'DEG'],
    ['1/3+1/3+1/3-1', 'DEG'],
    ['exp(ln(7))-7', 'DEG'],
    ['ln(e^2)-2', 'DEG'],
    ['ln(0.1+0.2+0.7)', 'DEG'],
    ['asin(0.5)-30', 'DEG'],
    ['tan(60)-sqrt(3)', 'DEG'],
    ['sin(37)^2+cos(37)^2-1', 'DEG'],
    ['sin(1000*pi)', 'RAD'],
    ['cos(5*pi/2)', 'RAD'],
  ])('%s en %s = 0', (expresion, modo) => {
    expect(calcular(expresion, modo)).toBe('0')
  })
})

describe('resultados demasiado pequeños (criterio C5)', () => {
  it.each([
    'exp(-1000)', '10^-400', '1/10^-400', '1+exp(-1000)', '10^-200*10^-200', '10^-200/10^200',
    '0.5^2000', '1e-400', '1+1e-400', '.001e-400', 'sin(5e-324)',
  ])('%s → RESULTADO_FUERA_DE_RANGO', (expresion) => {
    expect(codigoDe(expresion)).toBe('RESULTADO_FUERA_DE_RANGO')
  })

  it.each([
    '0*5', 'sin(0)', '2-2', '0/5', '0^5', 'ln(1)', 'sin(180)', 'cos(90)', 'acos(1)', 'atan(0)',
    'sqrt(0)', 'abs(0)', '0e-400', '0.00', '0^0.5',
  ])('%s es un 0 exacto', (expresion) => {
    expect(calcular(expresion)).toBe('0')
  })

  it('conserva lo pequeño que sí se puede representar', () => {
    expect(calcular('10^-300')).toBe('1e-300')
    expect(calcular('sin(1e-300)', 'RAD')).toBe('1e-300')
  })

  it('una expresión inválida sigue siendo inválida aunque tenga números diminutos', () => {
    expect(codigoDe('1e-400+foo')).toBe('EXPRESION_INVALIDA')
  })
})

describe('dominio sin tolerancias fijas', () => {
  it.each(['asin(1.000000000000001)', '3.000000000000001!', '(-8)^3.000000000000001'])('%s', (expresion) => {
    expect(codigoDe(expresion)).toBe('FUERA_DE_DOMINIO')
  })
  it('acepta lo que solo sale del dominio por ruido', () => {
    expect(calcular('asin(1.1*1.1/1.21)')).toBe('90')
    expect(calcular('(-8)^((0.1+0.2)*10)')).toBe('-512')
  })
})
