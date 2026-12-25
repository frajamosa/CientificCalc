import { peticionInvalida } from './errores.js'

const LARGO_MAXIMO = 200
const MODOS = ['DEG', 'RAD']

function validarCuerpo(cuerpo) {
  if (cuerpo === null || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) {
    throw peticionInvalida('La petición debe traer un objeto JSON.')
  }
}

function validarModo(modoAngular) {
  if (modoAngular !== undefined && !MODOS.includes(modoAngular)) {
    throw peticionInvalida('El modo angular debe ser DEG o RAD.')
  }
}

/** Valida el cuerpo de POST /api/calcular y aplica el modo por defecto. */
export function validarCalculo(cuerpo) {
  validarCuerpo(cuerpo)
  const { expresion, modoAngular } = cuerpo
  if (typeof expresion !== 'string' || expresion.trim() === '') {
    throw peticionInvalida('Escribe una expresión para calcular.')
  }
  if (expresion.length > LARGO_MAXIMO) {
    throw peticionInvalida(`La expresión admite como máximo ${LARGO_MAXIMO} caracteres.`)
  }
  validarModo(modoAngular)
  return { expresion, modoAngular: modoAngular ?? 'DEG' }
}
