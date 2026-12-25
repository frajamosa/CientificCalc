import { ErrorApi, peticionInvalida } from './errores.js'

const LARGO_MAXIMO = 200
const LIMITE_POR_DEFECTO = 20
const LIMITE_MAXIMO = 100
const MODOS = ['DEG', 'RAD']
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

// CALCULO no está: solo lo registra POST /api/calcular.
const TIPOS_DE_ACCION = [
  'LIMPIAR',
  'BORRAR',
  'CAMBIO_MODO',
  'MEMORIA_GUARDAR',
  'MEMORIA_SUMAR',
  'MEMORIA_RECUPERAR',
  'MEMORIA_LIMPIAR',
  'HISTORIAL_REUTILIZAR',
]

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

function validarTexto(texto, nombre) {
  if (texto.length > LARGO_MAXIMO) {
    throw peticionInvalida(`${nombre} admite como máximo ${LARGO_MAXIMO} caracteres.`)
  }
  // PostgreSQL no puede guardar el carácter nulo en una columna de texto.
  if (texto.includes('\0')) {
    throw peticionInvalida(`${nombre} contiene caracteres no permitidos.`)
  }
}

/** Valida el encabezado X-Sesion-Id. */
export function validarSesion(sesionId) {
  if (!UUID.test(sesionId ?? '')) {
    throw new ErrorApi('SESION_INVALIDA', 'Falta el identificador de sesión o no es válido.', 400)
  }
  return sesionId
}

/** Valida el cuerpo de POST /api/calcular y aplica el modo por defecto. */
export function validarCalculo(cuerpo) {
  validarCuerpo(cuerpo)
  const { expresion, modoAngular } = cuerpo
  if (typeof expresion !== 'string' || expresion.trim() === '') {
    throw peticionInvalida('Escribe una expresión para calcular.')
  }
  validarTexto(expresion, 'La expresión')
  validarModo(modoAngular)
  return { expresion, modoAngular: modoAngular ?? 'DEG' }
}

/** Valida el cuerpo de POST /api/acciones. */
export function validarAccion(cuerpo) {
  validarCuerpo(cuerpo)
  const { tipo, detalle, modoAngular } = cuerpo
  if (!TIPOS_DE_ACCION.includes(tipo)) {
    throw peticionInvalida('El tipo de acción no está permitido.')
  }
  if (detalle !== undefined) {
    if (typeof detalle !== 'string') throw peticionInvalida('El detalle debe ser un texto.')
    validarTexto(detalle, 'El detalle')
  }
  if (tipo === 'CAMBIO_MODO' && !MODOS.includes(detalle)) {
    throw peticionInvalida('El detalle de un cambio de modo debe ser DEG o RAD.')
  }
  validarModo(modoAngular)
  return { tipo, detalle, modoAngular }
}

/** Valida el parámetro `limite` de GET /api/historial. */
export function validarLimite(limite) {
  if (limite === undefined) return LIMITE_POR_DEFECTO
  const numero = typeof limite === 'string' && /^\d+$/.test(limite) ? Number(limite) : NaN
  if (!(numero >= 1 && numero <= LIMITE_MAXIMO)) {
    throw peticionInvalida(`El límite debe ser un número entero entre 1 y ${LIMITE_MAXIMO}.`)
  }
  return numero
}
