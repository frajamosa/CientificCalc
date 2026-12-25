import { useCallback, useEffect, useRef, useState } from 'react'
import { consultarHistorial, registrarAccion } from './logica/api.js'

// Tope para que un registro lento no retrase los cálculos de forma notoria.
const ESPERA_MAXIMA_REGISTROS_MS = 500

/** Historial de la sesión y registro de las acciones que no son cálculos. */
export function useHistorial() {
  const [acciones, setAcciones] = useState([])
  const [noDisponible, setNoDisponible] = useState(false)
  const ultimaConsulta = useRef(0)
  const envios = useRef(Promise.resolve())
  const enviosPendientes = useRef(0)

  const actualizar = useCallback(async () => {
    const consulta = ++ultimaConsulta.current
    const resultado = await consultarHistorial().catch(() => null)
    // Una respuesta atrasada no debe reemplazar a una más nueva.
    if (consulta !== ultimaConsulta.current) return
    if (resultado) setAcciones(resultado)
    setNoDisponible(!resultado)
  }, [])

  // Los envíos van de a uno para que queden registrados en el orden en que ocurrieron.
  const registrar = useCallback((accion) => {
    enviosPendientes.current++
    envios.current = envios.current.then(async () => {
      await registrarAccion(accion)
      enviosPendientes.current--
      if (enviosPendientes.current === 0) actualizar()
    })
  }, [actualizar])

  /** Se resuelve cuando terminan los envíos pendientes o se cumple el tope de espera. */
  const esperarRegistros = useCallback(async () => {
    if (enviosPendientes.current === 0) return
    let temporizador
    const tope = new Promise((resolver) => {
      temporizador = setTimeout(resolver, ESPERA_MAXIMA_REGISTROS_MS)
    })
    await Promise.race([envios.current, tope])
    clearTimeout(temporizador)
  }, [])

  useEffect(() => {
    actualizar()
  }, [actualizar])

  return { acciones, noDisponible, registrar, actualizar, esperarRegistros }
}
