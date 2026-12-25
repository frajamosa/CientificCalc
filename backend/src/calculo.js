import { parse } from 'mathjs'
import { ErrorCalculo } from './errores.js'

/*
 * Evaluación de expresiones científicas. Módulo puro: no conoce Express ni la base.
 *
 * mathjs se usa solo para analizar la sintaxis. El árbol se recorre con una lista
 * blanca y se calcula con las funciones de este archivo, así ningún identificador
 * ajeno a la especificación llega a ejecutarse y cada error sale con su código.
 */

const DIGITOS_SIGNIFICATIVOS = 12
// Diferencias relativas menores que esto son ruido de coma flotante.
const TOLERANCIA = 1e-14
const FACTORIAL_MAXIMO = 170

const invalida = () =>
  new ErrorCalculo('EXPRESION_INVALIDA', 'La expresión no es válida. Revisa los números, operadores y paréntesis.')
const divisionPorCero = () => new ErrorCalculo('DIVISION_POR_CERO', 'No se puede dividir por cero.')
const fueraDeDominio = (mensaje) => new ErrorCalculo('FUERA_DE_DOMINIO', mensaje)
const fueraDeRango = () =>
  new ErrorCalculo('RESULTADO_FUERA_DE_RANGO', 'El resultado es demasiado grande para mostrarlo.')

/** Lleva al entero más cercano los valores que solo difieren de él por ruido. */
function ajustarEntero(x) {
  const entero = Math.round(x)
  return Math.abs(x - entero) <= TOLERANCIA * Math.abs(x) ? entero : x
}

/** Suma que devuelve 0 cuando los operandos se cancelan salvo por ruido (0.1 + 0.2 - 0.3). */
function sumar(a, b) {
  const suma = a + b
  const ruido = 4 * Number.EPSILON * Math.max(Math.abs(a), Math.abs(b))
  return Math.abs(suma) <= ruido && a !== 0 && b !== 0 ? 0 : suma
}

function dividir(a, b) {
  if (b === 0) throw divisionPorCero()
  return a / b
}

function potencia(base, exponente) {
  if (base === 0 && exponente < 0) throw divisionPorCero()
  if (base < 0) {
    const entero = ajustarEntero(exponente)
    if (!Number.isInteger(entero)) {
      throw fueraDeDominio('No se puede elevar un número negativo a un exponente con decimales.')
    }
    return base ** entero
  }
  return base ** exponente
}

function factorial(x) {
  const n = ajustarEntero(x)
  if (n < 0 || !Number.isInteger(n)) {
    throw fueraDeDominio('El factorial solo existe para números enteros desde cero.')
  }
  if (n > FACTORIAL_MAXIMO) throw fueraDeRango()
  let producto = 1
  for (let i = 2; i <= n; i++) producto *= i
  return producto
}

/** Seno y coseno en grados, exactos en los ángulos notables. */
function senoCosenoGrados(grados) {
  const reducido = grados % 360
  const cuartos = Math.round(reducido / 90)
  const resto = reducido - cuartos * 90
  const radianes = (resto * Math.PI) / 180
  const seno = Math.abs(resto) === 30 ? Math.sign(resto) * 0.5 : Math.sin(radianes)
  // A 45° ambos valen lo mismo; se iguala para que la tangente sea exactamente 1.
  const coseno = Math.abs(resto) === 45 ? Math.abs(seno) : Math.cos(radianes)
  switch (((cuartos % 4) + 4) % 4) {
    case 0: return { seno, coseno }
    case 1: return { seno: coseno, coseno: -seno }
    case 2: return { seno: -seno, coseno: -coseno }
    default: return { seno: -coseno, coseno: seno }
  }
}

/** Seno y coseno en radianes; anula el residuo que deja pi al no ser exacto (sin(pi) = 0). */
function senoCosenoRadianes(x) {
  const ruido = Math.abs(x) >= 1 ? Number.EPSILON * Math.abs(x) : 0
  const limpiar = (valor) => (Math.abs(valor) <= ruido ? 0 : valor)
  return { seno: limpiar(Math.sin(x)), coseno: limpiar(Math.cos(x)) }
}

const senoCoseno = (x, modo) => (modo === 'DEG' ? senoCosenoGrados(x) : senoCosenoRadianes(x))
const desdeRadianes = (x, modo) => (modo === 'DEG' ? (x * 180) / Math.PI : x)

function tangente(x, modo) {
  const { seno, coseno } = senoCoseno(x, modo)
  if (coseno === 0) throw fueraDeDominio('La tangente no existe para ese ángulo.')
  return seno / coseno
}

function acotarArco(x, nombre) {
  if (Math.abs(x) > 1 + TOLERANCIA) {
    throw fueraDeDominio(`El ${nombre} solo existe para valores entre -1 y 1.`)
  }
  return Math.max(-1, Math.min(1, x))
}

function logaritmo(calcular) {
  return (x) => {
    if (x <= 0) throw fueraDeDominio('El logaritmo solo existe para números mayores que cero.')
    return calcular(x)
  }
}

function raiz(x) {
  if (x < 0) throw fueraDeDominio('No existe la raíz cuadrada de un número negativo.')
  return Math.sqrt(x)
}

// Se usan Map, y no objetos, para que nombres como «constructor» no encuentren nada heredado.
const CONSTANTES = new Map([
  ['pi', Math.PI],
  ['e', Math.E],
])

const FUNCIONES = new Map([
  ['sin', (x, modo) => senoCoseno(x, modo).seno],
  ['cos', (x, modo) => senoCoseno(x, modo).coseno],
  ['tan', tangente],
  ['asin', (x, modo) => desdeRadianes(Math.asin(acotarArco(x, 'arcoseno')), modo)],
  ['acos', (x, modo) => desdeRadianes(Math.acos(acotarArco(x, 'arcocoseno')), modo)],
  ['atan', (x, modo) => desdeRadianes(Math.atan(x), modo)],
  ['log', logaritmo(Math.log10)],
  ['ln', logaritmo(Math.log)],
  ['sqrt', raiz],
  ['abs', Math.abs],
  ['exp', Math.exp],
])

const OPERADORES = new Map([
  ['add', sumar],
  ['subtract', (a, b) => sumar(a, -b)],
  ['multiply', (a, b) => a * b],
  ['divide', dividir],
  ['pow', potencia],
  ['unaryMinus', (a) => -a],
  ['unaryPlus', (a) => a],
  ['factorial', factorial],
])

// Solo números decimales, letras, operadores, paréntesis y espacios.
const CARACTERES_PERMITIDOS = /^[0-9A-Za-z.+\-*/^()!\s]*$/
// mathjs entiende como números literales como 0x10 e Infinity, que la especificación no incluye.
const LITERALES_AJENOS = /0[xob]|Infinity|NaN/i

function analizar(expresion) {
  if (!CARACTERES_PERMITIDOS.test(expresion) || LITERALES_AJENOS.test(expresion)) throw invalida()
  try {
    return parse(expresion)
  } catch {
    throw invalida()
  }
}

/** Rechaza cualquier nodo fuera de la lista blanca, antes de calcular nada. */
function validar(nodo) {
  switch (nodo.type) {
    case 'ConstantNode':
      if (typeof nodo.value !== 'number') throw invalida()
      return
    case 'SymbolNode':
      if (!CONSTANTES.has(nodo.name)) throw invalida()
      return
    case 'ParenthesisNode':
      return validar(nodo.content)
    case 'OperatorNode':
      if (!OPERADORES.has(nodo.fn)) throw invalida()
      return nodo.args.forEach(validar)
    case 'FunctionNode':
      if (nodo.fn.type !== 'SymbolNode' || !FUNCIONES.has(nodo.fn.name) || nodo.args.length !== 1) {
        throw invalida()
      }
      return validar(nodo.args[0])
    default:
      throw invalida()
  }
}

function evaluar(nodo, modo) {
  const valor = evaluarNodo(nodo, modo)
  if (!Number.isFinite(valor)) throw fueraDeRango()
  return valor
}

function evaluarNodo(nodo, modo) {
  switch (nodo.type) {
    case 'ConstantNode':
      return nodo.value
    case 'SymbolNode':
      return CONSTANTES.get(nodo.name)
    case 'ParenthesisNode':
      return evaluar(nodo.content, modo)
    case 'OperatorNode':
      return OPERADORES.get(nodo.fn)(...nodo.args.map((arg) => evaluar(arg, modo)))
    default:
      return FUNCIONES.get(nodo.fn.name)(evaluar(nodo.args[0], modo), modo)
  }
}

function formatear(valor) {
  // Number() quita los ceros sobrantes; String() muestra -0 como «0».
  return String(Number(valor.toPrecision(DIGITOS_SIGNIFICATIVOS)))
}

/**
 * Evalúa una expresión y devuelve el resultado como texto.
 * @param {string} expresion
 * @param {'DEG' | 'RAD'} [modoAngular]
 * @returns {string}
 * @throws {ErrorCalculo} si la expresión no se puede evaluar
 */
export function calcular(expresion, modoAngular = 'DEG') {
  const arbol = analizar(expresion)
  validar(arbol)
  return formatear(evaluar(arbol, modoAngular))
}
