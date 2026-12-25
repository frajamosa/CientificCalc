import { vi } from 'vitest'

export const json = (estado, datos) =>
  new Response(JSON.stringify(datos), {
    status: estado,
    headers: { 'Content-Type': 'application/json' },
  })

/**
 * Reemplaza `fetch` por una API simulada. `resultados` asocia cada expresión
 * con su resultado o con una función que devuelve la respuesta completa.
 */
export function simularApi(resultados = {}, rutas = {}) {
  const manejadores = {
    '/api/calcular': ({ expresion }) => {
      const valor = resultados[expresion]
      if (valor === undefined) throw new Error(`Expresión no simulada: ${expresion}`)
      return typeof valor === 'function' ? valor() : json(200, { resultado: valor, registrado: true })
    },
    '/api/acciones': () => json(201, { registrado: true }),
    '/api/historial': () => json(200, { acciones: [] }),
    ...rutas,
  }
  const llamadas = []
  vi.stubGlobal('fetch', vi.fn(async (url, opciones = {}) => {
    const ruta = String(url).split('?')[0]
    const cuerpo = opciones.body ? JSON.parse(opciones.body) : undefined
    llamadas.push({ url: String(url), ruta, cuerpo, encabezados: new Headers(opciones.headers) })
    return manejadores[ruta](cuerpo, opciones)
  }))
  return {
    llamadas,
    en: (ruta) => llamadas.filter((llamada) => llamada.ruta === ruta),
    calculos: () => llamadas.filter(({ ruta }) => ruta === '/api/calcular').map(({ cuerpo }) => cuerpo),
  }
}
