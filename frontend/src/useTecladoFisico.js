import { useEffect } from 'react'

const CONTROLES = {
  Enter: { tipo: 'CALCULAR' },
  Backspace: { tipo: 'BORRAR' },
  Escape: { tipo: 'LIMPIAR' },
}
const VISIBLES = { '*': '×', '/': '÷' }

function accionDeCaracter(caracter) {
  if (!/^[\d+\-*/^().]$/.test(caracter)) return null
  return { tipo: 'INSERTAR', texto: VISIBLES[caracter] ?? caracter }
}

export function useTecladoFisico(ejecutar) {
  useEffect(() => {
    let teclaMuerta = false

    const alPresionar = (evento) => {
      const esAltGr = evento.getModifierState('AltGraph')
      if (evento.metaKey || ((evento.ctrlKey || evento.altKey) && !esAltGr)) return

      // En teclados en español `^` es una tecla muerta: el carácter llega con la
      // tecla siguiente, en `keypress`, así que esa tecla no se procesa aquí.
      if (evento.key === 'Dead') {
        teclaMuerta = true
        return
      }
      if (teclaMuerta && evento.key.length === 1) {
        teclaMuerta = false
        return
      }

      const control = CONTROLES[evento.key]
      const accion = control ?? accionDeCaracter(evento.key)
      if (!accion) return
      // Evita además que Enter vuelva a pulsar el botón que tiene el foco.
      evento.preventDefault()
      if (evento.key === 'Enter' && evento.repeat) return
      ejecutar(accion)
    }

    // Solo llega aquí lo que `alPresionar` dejó pasar.
    const alEscribir = (evento) => {
      const accion = accionDeCaracter(evento.key)
      if (accion) ejecutar(accion)
    }

    window.addEventListener('keydown', alPresionar)
    window.addEventListener('keypress', alEscribir)
    return () => {
      window.removeEventListener('keydown', alPresionar)
      window.removeEventListener('keypress', alEscribir)
    }
  }, [ejecutar])
}
