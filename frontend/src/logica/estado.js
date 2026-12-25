import { aExpresionApi, borrarUltimo, comoOperando, continuaDesdeResultado, sumar } from './expresion.js'

export const ESTADO_INICIAL = {
  expresion: '',
  resultado: null,
  error: null,
  aviso: null,
  // Indica que la expresión en pantalla ya se calculó y no se ha editado desde entonces.
  calculada: false,
  calculando: false,
  modoAngular: 'DEG',
  memoria: null,
}

export const AVISO_SIN_REGISTRO = 'El cálculo no quedó registrado'

function editar(estado, expresion) {
  return { ...estado, expresion, error: null, aviso: null, calculada: false }
}

function insertar(estado, texto) {
  if (!estado.calculada) return editar(estado, estado.expresion + texto)
  // Tras un resultado, un operador sigue desde él y cualquier otra tecla empieza de nuevo.
  const base = continuaDesdeResultado(texto) ? comoOperando(estado.resultado) : ''
  return editar(estado, base + texto)
}

/**
 * Aplica una acción sobre el estado. Devuelve el mismo objeto si la acción no
 * tiene efecto (por ejemplo, `MS` sin un resultado que guardar).
 */
export function aplicar(estado, accion) {
  const { resultado, memoria } = estado
  switch (accion.tipo) {
    case 'INSERTAR':
      return insertar(estado, accion.texto)
    case 'LIMPIAR':
      return { ...ESTADO_INICIAL, modoAngular: estado.modoAngular, memoria }
    case 'BORRAR':
      return editar(estado, borrarUltimo(estado.expresion))
    case 'CAMBIO_MODO':
      return accion.modo === estado.modoAngular ? estado : { ...estado, modoAngular: accion.modo }
    case 'MEMORIA_GUARDAR':
      return resultado === null ? estado : { ...estado, memoria: resultado }
    case 'MEMORIA_SUMAR': {
      if (resultado === null) return estado
      const suma = sumar(memoria ?? 0, resultado)
      // Si la suma se desborda se conserva la memoria: `Infinity` no se podría usar después.
      return Number.isFinite(Number(suma)) ? { ...estado, memoria: suma } : estado
    }
    case 'MEMORIA_RECUPERAR':
      return memoria === null ? estado : insertar(estado, comoOperando(memoria))
    case 'MEMORIA_LIMPIAR':
      return memoria === null ? estado : { ...estado, memoria: null }
    case 'HISTORIAL_REUTILIZAR':
      return editar(estado, accion.expresion)
    case 'CALCULO_INICIADO':
      return { ...estado, calculando: true, error: null, aviso: null }
    case 'CALCULO_TERMINADO': {
      const { respuesta } = accion
      return {
        ...estado,
        calculando: false,
        calculada: !respuesta.error,
        resultado: respuesta.error ? null : respuesta.resultado,
        error: respuesta.error ?? null,
        aviso: respuesta.registrado === false ? AVISO_SIN_REGISTRO : null,
      }
    }
    default:
      return estado
  }
}

// Acciones que se informan a la API, con el detalle que acompaña a cada una.
const DETALLES = {
  LIMPIAR: () => undefined,
  BORRAR: () => undefined,
  CAMBIO_MODO: (_antes, _accion, despues) => despues.modoAngular,
  // En memoria se informa el valor que queda guardado, no el sumando.
  MEMORIA_GUARDAR: (_antes, _accion, despues) => despues.memoria,
  MEMORIA_SUMAR: (_antes, _accion, despues) => despues.memoria,
  MEMORIA_RECUPERAR: (antes) => antes.memoria,
  MEMORIA_LIMPIAR: () => undefined,
  HISTORIAL_REUTILIZAR: (_antes, accion) => aExpresionApi(accion.expresion),
}

/** Devuelve lo que hay que registrar de una acción, o `null` si no se registra o no tuvo efecto. */
export function registroDe(antes, accion, despues) {
  if (antes === despues || !Object.hasOwn(DETALLES, accion.tipo)) return null
  return {
    tipo: accion.tipo,
    detalle: DETALLES[accion.tipo](antes, accion, despues),
    modoAngular: despues.modoAngular,
  }
}
