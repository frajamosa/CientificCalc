import { borrarUltimo, comoOperando, continuaDesdeResultado, sumar } from './expresion.js'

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
    case 'MEMORIA_SUMAR':
      return resultado === null ? estado : { ...estado, memoria: sumar(memoria ?? 0, resultado) }
    case 'MEMORIA_RECUPERAR':
      return memoria === null ? estado : insertar(estado, comoOperando(memoria))
    case 'MEMORIA_LIMPIAR':
      return memoria === null ? estado : { ...estado, memoria: null }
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
