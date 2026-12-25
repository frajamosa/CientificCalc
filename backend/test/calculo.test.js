import { describe, expect, it } from 'vitest'
import { calcular } from '../src/calculo.js'

function codigoDe(expresion, modo) {
  try {
    return `sin error: ${calcular(expresion, modo)}`
  } catch (error) {
    return error.codigo ?? error
  }
}

describe('evaluación de expresiones', () => {
  it.each([
    ['2 + 3 * 4', '14'],
    ['sqrt(16) + log(1000) + ln(e)', '8'],
    ['5! + 2^10', '1144'],
    ['0.1 + 0.2', '0.3'],
    ['(2 + 3) * 4', '20'],
    ['10 - 4 - 3', '3'],
    ['7 / 2', '3.5'],
    ['-5 + 2', '-3'],
    ['2 * -3', '-6'],
    ['-2^2', '-4'],
    ['2^3^2', '512'],
    ['2^-1', '0.5'],
    ['-5!', '-120'],
    ['0!', '1'],
    ['.5 + 1.', '1.5'],
    ['abs(-7.5)', '7.5'],
    ['exp(0)', '1'],
    ['exp(1) - e', '0'],
    ['(-8)^3', '-512'],
    ['2pi', '6.28318530718'],
    ['2(3 + 4)', '14'],
    ['1e+21 + 0', '1e+21'],
  ])('%s = %s', (expresion, esperado) => {
    expect(calcular(expresion)).toBe(esperado)
  })

  it('redondea a 12 dígitos significativos', () => {
    expect(calcular('1/3')).toBe('0.333333333333')
    expect(calcular('2/3 * 1000')).toBe('666.666666667')
    expect(calcular('pi')).toBe('3.14159265359')
  })

  it.each([
    ['0.1 + 0.2 - 0.3', '0'],
    ['sqrt(2)^2 - 2', '0'],
    ['0 * -1', '0'],
    ['((0.1 + 0.2) * 10)!', '6'],
  ])('no muestra ruido de coma flotante en %s', (expresion, esperado) => {
    expect(calcular(expresion)).toBe(esperado)
  })

  it('conserva los valores pequeños legítimos', () => {
    expect(calcular('1e-20 + 0')).toBe('1e-20')
    expect(calcular('sin(1e-16)', 'RAD')).toBe('1e-16')
  })
})

describe('modo angular', () => {
  it.each([
    ['sin(90)', 'DEG', '1'],
    ['sin(pi/2)', 'RAD', '1'],
    ['asin(1)', 'DEG', '90'],
    ['asin(1)', 'RAD', '1.57079632679'],
    ['acos(0)', 'DEG', '90'],
    ['acos(-1)', 'RAD', '3.14159265359'],
    ['atan(1)', 'DEG', '45'],
    ['atan(1)', 'RAD', '0.785398163397'],
    ['sin(30)', 'DEG', '0.5'],
    ['sin(-30)', 'DEG', '-0.5'],
    ['cos(60)', 'DEG', '0.5'],
    ['cos(120)', 'DEG', '-0.5'],
    ['cos(90)', 'DEG', '0'],
    ['cos(-270)', 'DEG', '0'],
    ['sin(180)', 'DEG', '0'],
    ['sin(360000000)', 'DEG', '0'],
    ['tan(45)', 'DEG', '1'],
    ['tan(135)', 'DEG', '-1'],
    ['tan(225) - 1', 'DEG', '0'],
    ['sin(pi)', 'RAD', '0'],
    ['cos(pi/2)', 'RAD', '0'],
    ['cos(pi)', 'RAD', '-1'],
    ['sin(1)', 'DEG', '0.0174524064373'],
    ['sin(1)', 'RAD', '0.841470984808'],
  ])('%s en %s = %s', (expresion, modo, esperado) => {
    expect(calcular(expresion, modo)).toBe(esperado)
  })

  it('usa grados si no se indica el modo', () => {
    expect(calcular('sin(90)')).toBe('1')
  })

  it('coincide con Math en ángulos cualesquiera', () => {
    for (let grados = -725; grados <= 725; grados += 7.3) {
      const radianes = (grados * Math.PI) / 180
      expect(Number(calcular(`sin(${grados})`))).toBeCloseTo(Math.sin(radianes), 11)
      expect(Number(calcular(`cos(${grados})`))).toBeCloseTo(Math.cos(radianes), 11)
    }
  })
})

describe('errores de cálculo', () => {
  it.each([
    ['5 / 0', 'DIVISION_POR_CERO'],
    ['0 / 0', 'DIVISION_POR_CERO'],
    ['0^-1', 'DIVISION_POR_CERO'],
    ['1 / (0.1 + 0.2 - 0.3)', 'DIVISION_POR_CERO'],
    ['1 / cos(90)', 'DIVISION_POR_CERO'],
    ['sqrt(-4)', 'FUERA_DE_DOMINIO'],
    ['log(0)', 'FUERA_DE_DOMINIO'],
    ['log(-1)', 'FUERA_DE_DOMINIO'],
    ['ln(0)', 'FUERA_DE_DOMINIO'],
    ['asin(2)', 'FUERA_DE_DOMINIO'],
    ['acos(-1.1)', 'FUERA_DE_DOMINIO'],
    ['(-1)!', 'FUERA_DE_DOMINIO'],
    ['2.5!', 'FUERA_DE_DOMINIO'],
    ['tan(90)', 'FUERA_DE_DOMINIO'],
    ['tan(270)', 'FUERA_DE_DOMINIO'],
    ['(-8)^(1/3)', 'FUERA_DE_DOMINIO'],
    ['171!', 'RESULTADO_FUERA_DE_RANGO'],
    ['999999999!', 'RESULTADO_FUERA_DE_RANGO'],
    ['10^1000', 'RESULTADO_FUERA_DE_RANGO'],
    ['1e999', 'RESULTADO_FUERA_DE_RANGO'],
    ['exp(1000)', 'RESULTADO_FUERA_DE_RANGO'],
    ['1 / 10^1000', 'RESULTADO_FUERA_DE_RANGO'],
    ['2 + * 3', 'EXPRESION_INVALIDA'],
    ['foo(2)', 'EXPRESION_INVALIDA'],
    ['(2 + 3', 'EXPRESION_INVALIDA'],
    ['2 + 3)', 'EXPRESION_INVALIDA'],
    ['()', 'EXPRESION_INVALIDA'],
    ['sin()', 'EXPRESION_INVALIDA'],
    ['1.2.3', 'EXPRESION_INVALIDA'],
    ['2 3', 'EXPRESION_INVALIDA'],
  ])('%s → %s', (expresion, codigo) => {
    expect(codigoDe(expresion)).toBe(codigo)
  })

  it('tan(pi/2) en radianes también queda fuera de dominio', () => {
    expect(codigoDe('tan(pi/2)', 'RAD')).toBe('FUERA_DE_DOMINIO')
  })
})

describe('evaluación segura', () => {
  it.each([
    'process.exit()', 'import("fs")', 'eval("1")', 'constructor(1)', 'toString(1)', '__proto__',
    'sin.constructor("return 1")()', 'a = 1', 'f(x) = x', '[1, 2]', '{a: 1}', '1:3', '"texto"',
    '2 mod 3', '10 % 3', '2 > 1', 'not 1', '1; 2', '1\n2', 'i', 'x', 'tau', 'Infinity', 'NaN',
    'true', 'null', 'undefined', '0x10', '0b11', '2 .* 3', '5 cm', '2 to 3', 'log(8, 2)', 'cbrt(8)',
    'SIN(90)', 'sin 90', 'e(2)', '2 # nota', '1 / 0 + foo',
  ])('rechaza %s', (expresion) => {
    expect(codigoDe(expresion)).toBe('EXPRESION_INVALIDA')
  })

  it('soporta el anidamiento máximo que cabe en 200 caracteres', () => {
    expect(calcular(`${'('.repeat(99)}7${')'.repeat(99)}`)).toBe('7')
  })
})
