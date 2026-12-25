import { expect, it } from 'vitest'
import { aExpresionApi, aExpresionVisible } from '../src/logica/expresion.js'

it.each(['1+1', '2×3', '5÷0', '√(16)', 'sin(π÷2)', '2e+3', '2πe', 'exp(2)-asin(1)', '(1.5×10^(-7))!'])(
  '%s vuelve igual después de pasar por la API',
  (visible) => {
    expect(aExpresionVisible(aExpresionApi(visible))).toBe(visible)
  },
)
