import { describe, expect, it } from 'vitest'
import { calcular } from '../src/calculo.js'

const codigoDe = (expresion, modo) => {
  try {
    return `sin error: ${calcular(expresion, modo)}`
  } catch (error) {
    return error.codigo ?? error
  }
}

// El seno de un ángulo muy grande y ya redondeado arrastra un error acumulado mayor que 1.
describe('valores con un error acumulado enorme', () => {
  it.each([
    ['asin(3*sin(exp(40)))', 'DEG'],
    ['acos(3*sin(exp(40)))', 'DEG'],
    ['(3*sin(exp(40)))!', 'DEG'],
    ['(-2)^(3*sin(exp(40)))', 'DEG'],
    ['asin(10*sin(0.1*10^17))', 'RAD'],
    ['acos(10*sin(0.1*10^17))', 'RAD'],
    ['(10*sin(0.1*10^17))!', 'RAD'],
    ['(-8)^(10*sin(0.1*10^17))', 'RAD'],
    ['asin(tan(0.1*10^17))', 'RAD'],
    ['acos(tan(42.76^21.15))', 'RAD'],
    ['asin(0.1*10^17-10^16+1.5)', 'RAD'],
    ['(0.1*10^17-10^16+2.5)!', 'RAD'],
    ['(-2)^(0.1*10^17-10^16+2.5)', 'RAD'],
  ])('%s en %s → FUERA_DE_DOMINIO', (expresion, modo) => {
    expect(codigoDe(expresion, modo)).toBe('FUERA_DE_DOMINIO')
  })

  it('no borra una diferencia visible ni un valor pequeño pero real', () => {
    const y = 1e10 * Math.sin(0.1 * 1e9)
    expect(Number(calcular('10^10*sin(0.1*10^9)-(10^10*sin(0.1*10^9)+50)', 'RAD'))).toBeCloseTo(y - (y + 50), 3)
    const x = 1e-7 * Math.sin(0.1 * 1e17)
    const visible = (v) => String(Number(v.toPrecision(12)))
    expect(calcular('sin(10^-7*sin(0.1*10^17))', 'RAD')).toBe(visible(Math.sin(x)))
    expect(calcular('asin(10^-7*sin(0.1*10^17))', 'RAD')).toBe(visible(Math.asin(x)))
    expect(calcular('ln(1+10^-7*sin(0.1*10^17))', 'RAD')).toBe(visible(Math.log(1 + x)))
  })
})

describe('un 1 con ruido se trata como 1', () => {
  it.each([
    ['acos(0.1+0.2+0.7)', '0'],
    ['asin(0.1+0.2+0.7)', '90'],
    ['acos(sin(37)^2+cos(37)^2)', '0'],
    ['acos(-(1.1*1.1/1.21))', '180'],
  ])('%s = %s', (expresion, esperado) => {
    expect(calcular(expresion)).toBe(esperado)
  })
  it('pero un número distinto de 1 no', () => {
    expect(calcular('acos(0.999999999999)', 'RAD')).toBe(String(Number(Math.acos(0.999999999999).toPrecision(12))))
  })
})
