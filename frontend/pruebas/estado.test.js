import { expect, it } from 'vitest'
import { aplicar, ESTADO_INICIAL } from '../src/logica/estado.js'

it('M+ conserva la memoria si la suma se desborda', () => {
  const estado = { ...ESTADO_INICIAL, resultado: '1e+308', memoria: '1e+308' }
  expect(aplicar(estado, { tipo: 'MEMORIA_SUMAR' })).toBe(estado)
})
