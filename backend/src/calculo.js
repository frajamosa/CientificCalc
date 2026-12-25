import { parse } from 'mathjs'
import { ErrorCalculo } from './errores.js'

/*
 * Evaluación de expresiones científicas. Módulo puro: no conoce Express ni la base.
 *
 * mathjs se usa solo para analizar la sintaxis. El árbol se recorre con una lista
 * blanca y se calcula con las funciones de este archivo, así ningún identificador
 * ajeno a la especificación llega a ejecutarse y cada error sale con su código.
 *
 * Cada valor intermedio es un par { x, err }: el número y una cota de su error de
 * redondeo acumulado. Un resultado que no supera su propio error es ruido y vale 0
 * (ver «margen»: 0.1 + 0.2 - 0.3, sin(pi)); una diferencia exacta, por pequeña que sea al lado de
 * los operandos (2^52 + 1 - 2^52), tiene error 0 y se conserva.
 */

const DIGITOS_SIGNIFICATIVOS = 12
const FACTORIAL_MAXIMO = 170
// Error relativo de un redondeo, y margen para las funciones de Math.
const REDONDEO = Number.EPSILON / 2
const REDONDEO_FUNCION = 2 * Number.EPSILON
// Lo máximo que se corrige como ruido, relativo a la magnitud de los datos. Queda muy por debajo
// de los 12 dígitos visibles: nunca se cambia un valor que el usuario vería distinto.
const RUIDO_RELATIVO = 1e-14
// Tope absoluto: con números muy grandes el margen relativo llegaría a abarcar enteros completos.
const RUIDO_MAXIMO = 1e-6

const invalida = () =>
  new ErrorCalculo('EXPRESION_INVALIDA', 'La expresión no es válida. Revisa los números, operadores y paréntesis.')
const divisionPorCero = () => new ErrorCalculo('DIVISION_POR_CERO', 'No se puede dividir por cero.')
const fueraDeDominio = (mensaje) => new ErrorCalculo('FUERA_DE_DOMINIO', mensaje)
const fueraDeRango = () =>
  new ErrorCalculo('RESULTADO_FUERA_DE_RANGO', 'El resultado es demasiado grande o demasiado pequeño para mostrarlo.')

const exacto = (x) => ({ x, err: 0 })
const redondeado = (x) => ({ x, err: REDONDEO * Math.abs(x) })
/**
 * Cuánto puede apartarse un valor de otro y seguir siendo ruido. Toda decisión basada en el
 * error pasa por aquí: el error acumulado por sí solo no sirve, porque puede ser enorme
 * (el seno de un ángulo muy grande ya redondeado).
 */
const margen = (err, escala) => Math.min(err, RUIDO_RELATIVO * escala)
const sinRuido = ({ x, err }, limite) => (Math.abs(x) <= limite ? exacto(0) : { x, err })
const sonEnteros = (...valores) => valores.every(({ x, err }) => err === 0 && Number.isInteger(x))

/** Devuelve el entero que el valor representa, o NaN si no es entero ni salvo por su error. */
function comoEntero({ x, err }) {
  const entero = Math.round(x)
  return Math.abs(x - entero) <= Math.min(margen(err, Math.abs(x)), RUIDO_MAXIMO) ? entero : NaN
}

/** Un número escrito por el usuario es exacto si su forma decimal coincide con el valor binario. */
function literal(x) {
  const esExacto = Number.isInteger(x) || esDecimalExacto(x)
  return esExacto ? exacto(x) : redondeado(x)
}

/** Compara el decimal más corto que identifica a x con su desarrollo decimal completo. */
function esDecimalExacto(x) {
  const digitos = (texto) => texto.replace(/e.*$/, '').replace(/[.]/, '').replace(/^0+|0+$/g, '')
  return digitos(x.toPrecision(100)) === digitos(String(x))
}

function sumar(a, b) {
  const x = a.x + b.x
  // Lo que se perdió al redondear la suma (algoritmo TwoSum de Knuth).
  const parte = x - a.x
  const perdido = a.x - (x - parte) + (b.x - parte)
  const err = a.err + b.err + Math.abs(perdido)
  return sinRuido({ x, err }, margen(err, Math.max(Math.abs(a.x), Math.abs(b.x))))
}

const negar = ({ x, err }) => ({ x: -x, err })

function multiplicar(a, b) {
  const x = a.x * b.x
  if (!Number.isFinite(x)) throw fueraDeRango()
  if (x === 0 && a.x !== 0 && b.x !== 0) throw fueraDeRango()
  if (sonEnteros(a, b) && BigInt(a.x) * BigInt(b.x) === BigInt(x)) return exacto(x)
  return { x, err: Math.abs(a.x) * b.err + Math.abs(b.x) * a.err + REDONDEO * Math.abs(x) }
}

function dividir(a, b) {
  if (b.x === 0) throw divisionPorCero()
  const x = a.x / b.x
  if (!Number.isFinite(x)) throw fueraDeRango()
  if (x === 0 && a.x !== 0) throw fueraDeRango()
  if (sonEnteros(a, b, exacto(x)) && BigInt(x) * BigInt(b.x) === BigInt(a.x)) return exacto(x)
  return { x, err: a.err / Math.abs(b.x) + Math.abs(x) * (b.err / Math.abs(b.x) + REDONDEO) }
}

function potencia(base, exponente) {
  if (base.x === 0) {
    if (exponente.x < 0) throw divisionPorCero()
    return exacto(0 ** exponente.x)
  }
  const n = base.x < 0 ? comoEntero(exponente) : exponente.x
  if (Number.isNaN(n)) {
    throw fueraDeDominio('No se puede elevar un número negativo a un exponente con decimales.')
  }
  const x = base.x ** n
  if (!Number.isFinite(x) || x === 0) throw fueraDeRango()
  if (sonEnteros(base, exponente) && n >= 0) {
    if (Math.abs(base.x) === 1 || BigInt(base.x) ** BigInt(n) === BigInt(x)) return exacto(x)
  }
  const relativo =
    Math.abs(n) * (base.err / Math.abs(base.x)) +
    Math.abs(Math.log(Math.abs(base.x))) * exponente.err +
    REDONDEO_FUNCION
  return { x, err: Math.abs(x) * relativo }
}

function factorial(valor) {
  const n = comoEntero(valor)
  if (!(n >= 0)) throw fueraDeDominio('El factorial solo existe para números enteros desde cero.')
  if (n > FACTORIAL_MAXIMO) throw fueraDeRango()
  let producto = exacto(1)
  for (let i = 2; i <= n; i++) producto = multiplicar(producto, exacto(i))
  return producto
}

/** Seno y coseno en grados, exactos en los ángulos notables. */
function senoCosenoGrados(grados) {
  const reducido = grados % 360
  const cuartos = Math.round(reducido / 90)
  const resto = reducido - cuartos * 90
  const radianes = (resto * Math.PI) / 180
  if (radianes === 0 && resto !== 0) throw fueraDeRango()
  const seno = Math.abs(resto) === 30 ? Math.sign(resto) * 0.5 : Math.sin(radianes)
  // A 45° ambos valen lo mismo; se iguala para que la tangente sea exactamente 1.
  const coseno = Math.abs(resto) === 45 ? Math.abs(seno) : Math.cos(radianes)
  switch (((cuartos % 4) + 4) % 4) {
    case 0: return [seno, coseno]
    case 1: return [coseno, -seno]
    case 2: return [-seno, -coseno]
    default: return [-coseno, seno]
  }
}

function senoCoseno({ x, err }, modo) {
  const enGrados = modo === 'DEG'
  const [seno, coseno] = enGrados ? senoCosenoGrados(x) : [Math.sin(x), Math.cos(x)]
  const errAngulo = enGrados ? (err * Math.PI) / 180 : err
  const radianes = enGrados ? (Math.abs(x) * Math.PI) / 180 : Math.abs(x)
  const medir = (valor, derivada) => {
    const errValor = Math.abs(derivada) * errAngulo + REDONDEO_FUNCION * Math.abs(valor)
    return sinRuido({ x: valor, err: errValor }, Math.min(margen(errValor, radianes), RUIDO_MAXIMO))
  }
  return { seno: medir(seno, coseno), coseno: medir(coseno, seno) }
}

function tangente(valor, modo) {
  const { seno, coseno } = senoCoseno(valor, modo)
  if (coseno.x === 0) throw fueraDeDominio('La tangente no existe para ese ángulo.')
  return dividir(seno, coseno)
}

/** Función inversa: pasa el resultado a grados si corresponde. */
function arco(calcular, derivada) {
  return ({ x, err }, modo) => {
    const escala = modo === 'DEG' ? 180 / Math.PI : 1
    const angulo = modo === 'DEG' ? (calcular(x) * 180) / Math.PI : calcular(x)
    return { x: angulo, err: escala * derivada(x, err) * err + REDONDEO_FUNCION * Math.abs(angulo) }
  }
}

function arcoAcotado(nombre, calcular) {
  // Cerca de ±1 la derivada crece sin límite; el propio error le pone un tope.
  const evaluarArco = arco(calcular, (x, err) => 1 / Math.sqrt(Math.max(1 - x * x, err, Number.EPSILON)))
  return ({ x, err }, modo) => {
    // Un 1 con ruido se trata como 1: evita salir del dominio y que acos(1) no dé 0.
    const esUno = Math.abs(Math.abs(x) - 1) <= margen(err, 1)
    if (Math.abs(x) > 1 && !esUno) {
      throw fueraDeDominio(`El ${nombre} solo existe para valores entre -1 y 1.`)
    }
    return evaluarArco({ x: esUno ? Math.sign(x) : x, err }, modo)
  }
}

function logaritmo(calcular, escala) {
  return ({ x, err }) => {
    if (x <= 0) throw fueraDeDominio('El logaritmo solo existe para números mayores que cero.')
    const valor = calcular(x)
    const errValor = err / x / escala + REDONDEO_FUNCION * Math.abs(valor)
    return sinRuido({ x: valor, err: errValor }, margen(errValor, 1))
  }
}

function raiz({ x, err }) {
  if (x < 0) throw fueraDeDominio('No existe la raíz cuadrada de un número negativo.')
  if (x === 0) return exacto(0)
  const valor = Math.sqrt(x)
  if (err === 0 && Number.isSafeInteger(x) && valor * valor === x && Number.isInteger(valor)) return exacto(valor)
  return { x: valor, err: err / (2 * valor) + REDONDEO * valor }
}

function exponencial({ x, err }) {
  const valor = Math.exp(x)
  if (!Number.isFinite(valor) || valor === 0) throw fueraDeRango()
  return { x: valor, err: valor * (err + REDONDEO_FUNCION) }
}

// Se usan Map, y no objetos, para que nombres como «constructor» no encuentren nada heredado.
const CONSTANTES = new Map([
  ['pi', redondeado(Math.PI)],
  ['e', redondeado(Math.E)],
])

const FUNCIONES = new Map([
  ['sin', (valor, modo) => senoCoseno(valor, modo).seno],
  ['cos', (valor, modo) => senoCoseno(valor, modo).coseno],
  ['tan', tangente],
  ['asin', arcoAcotado('arcoseno', Math.asin)],
  ['acos', arcoAcotado('arcocoseno', Math.acos)],
  ['atan', arco(Math.atan, (x) => 1 / (1 + x * x))],
  ['log', logaritmo(Math.log10, Math.LN10)],
  ['ln', logaritmo(Math.log, 1)],
  ['sqrt', raiz],
  ['abs', ({ x, err }) => ({ x: Math.abs(x), err })],
  ['exp', exponencial],
])

const OPERADORES = new Map([
  ['add', sumar],
  ['subtract', (a, b) => sumar(a, negar(b))],
  ['multiply', multiplicar],
  ['divide', dividir],
  ['pow', potencia],
  ['unaryMinus', negar],
  ['unaryPlus', (a) => a],
  ['factorial', factorial],
])

// Solo números decimales, letras, operadores, paréntesis y espacios.
const CARACTERES_PERMITIDOS = /^[0-9A-Za-z.+\-*/^()!\s]*$/
// mathjs entiende como números literales como 0x10 e Infinity, que la especificación no incluye.
const LITERALES_AJENOS = /0[xob]|Infinity|NaN/i
const NUMEROS = /(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/gi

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

/** Un número como 1e-400 llega del análisis convertido en 0; se detecta en el texto original. */
function rechazarNumerosDiminutos(expresion) {
  for (const [numero, mantisa] of expresion.matchAll(NUMEROS)) {
    if (Number(numero) === 0 && /[1-9]/.test(mantisa)) throw fueraDeRango()
  }
}

function evaluar(nodo, modo) {
  const valor = evaluarNodo(nodo, modo)
  if (!Number.isFinite(valor.x)) throw fueraDeRango()
  return valor
}

function evaluarNodo(nodo, modo) {
  switch (nodo.type) {
    case 'ConstantNode':
      return literal(nodo.value)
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
  rechazarNumerosDiminutos(expresion)
  return formatear(evaluar(arbol, modoAngular).x)
}
