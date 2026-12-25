import { useCallback, useRef, useState } from 'react'
import { calcular } from './logica/api.js'
import { aplicar, ESTADO_INICIAL } from './logica/estado.js'
import { aExpresionApi } from './logica/expresion.js'

/**
 * Estado de la calculadora. Las teclas pulsadas mientras se espera a la API se
 * guardan y se aplican en orden al llegar la respuesta, para no perder ninguna.
 */
export function useCalculadora() {
  const [estado, setEstado] = useState(ESTADO_INICIAL)
  const actual = useRef(ESTADO_INICIAL)
  const enEspera = useRef([])
  const enCurso = useRef(null)

  const ejecutar = useCallback((accion) => {
    const cambiar = (cambio) => {
      actual.current = aplicar(actual.current, cambio)
      setEstado(actual.current)
    }

    const iniciarCalculo = async () => {
      const { expresion, modoAngular } = actual.current
      if (!expresion) return
      const control = new AbortController()
      enCurso.current = control
      cambiar({ tipo: 'CALCULO_INICIADO' })
      const respuesta = await calcular(aExpresionApi(expresion), modoAngular, control.signal)
      if (enCurso.current !== control) return // `C` canceló este cálculo.
      enCurso.current = null
      cambiar({ tipo: 'CALCULO_TERMINADO', respuesta })
      while (enEspera.current.length && !enCurso.current) procesar(enEspera.current.shift())
    }

    const procesar = (pedida) => {
      if (pedida.tipo === 'CALCULAR') iniciarCalculo()
      else cambiar(pedida)
    }

    // `C` no espera a la API, salvo que antes se haya pedido usar la memoria con ese resultado.
    const esperaMemoria = enEspera.current.some(({ tipo }) => tipo.startsWith('MEMORIA'))
    if (accion.tipo === 'LIMPIAR' && !esperaMemoria) {
      enCurso.current?.abort()
      enCurso.current = null
      enEspera.current = []
    }
    if (enCurso.current) enEspera.current.push(accion)
    else procesar(accion)
  }, [])

  return { estado, ejecutar }
}
