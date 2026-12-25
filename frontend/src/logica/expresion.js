// Tabla única de equivalencias entre lo que se muestra y lo que recibe la API.
const FUNCIONES = ['asin', 'acos', 'atan', 'sin', 'cos', 'tan', 'log', 'ln', 'abs', 'exp', '√']
const PARA_API = { '×': '*', '÷': '/', π: 'pi', '√(': 'sqrt(' }

const TOKEN = new RegExp(`(?:${FUNCIONES.join('|')})\\(|[\\d.]+|.`, 'gu')
const ULTIMO = new RegExp(`(?:(?:${FUNCIONES.join('|')})\\(|.)$`, 'u')
const OPERADOR_BINARIO_O_POSFIJO = /^[+\-×÷^!]$/

const esAlfanumerico = (caracter) => /[\w.]/.test(caracter ?? '')

/**
 * Traduce la expresión visible a la que entiende la API.
 * Separa con un espacio los símbolos contiguos: `2e+3` sería el número 2000
 * para el evaluador, cuando el usuario escribió 2·e + 3.
 */
export function aExpresionApi(visible) {
  let salida = ''
  for (const token of visible.match(TOKEN) ?? []) {
    const traducido = PARA_API[token] ?? token
    const separador = esAlfanumerico(salida.at(-1)) && esAlfanumerico(traducido[0]) ? ' ' : ''
    salida += separador + traducido
  }
  return salida
}

/** Operación inversa de `aExpresionApi`, para mostrar lo que devuelve el historial. */
export function aExpresionVisible(api) {
  return api
    .replaceAll(' ', '')
    .replaceAll('sqrt(', '√(')
    .replaceAll('pi', 'π')
    .replaceAll('*', '×')
    .replaceAll('/', '÷')
}

/** Quita el último elemento; una función como `sin(` se borra entera. */
export function borrarUltimo(visible) {
  return visible.replace(ULTIMO, '')
}

/**
 * Convierte un resultado de la API en texto que se puede insertar en una expresión.
 * Los negativos y la notación científica van entre paréntesis para no alterar la precedencia.
 */
export function comoOperando(valor) {
  const [mantisa, exponente] = String(valor).toLowerCase().split('e')
  if (exponente !== undefined) {
    const potencia = Number(exponente)
    return `(${mantisa}×10^${potencia < 0 ? `(${potencia})` : potencia})`
  }
  return mantisa.startsWith('-') ? `(${mantisa})` : mantisa
}

export const continuaDesdeResultado = (texto) => OPERADOR_BINARIO_O_POSFIJO.test(texto)

/** Suma dos valores con la misma precisión que usa la API (12 dígitos significativos). */
export function sumar(a, b) {
  return String(Number((Number(a) + Number(b)).toPrecision(12)))
}
