export const ERROR_CONEXION = 'No se pudo conectar con el servidor. Intenta de nuevo.'
const ESPERA_MAXIMA_MS = 10_000

/** Llama a la API y devuelve su JSON; lanza un error si no hay una respuesta interpretable. */
async function pedir(ruta, { cuerpo, senal } = {}) {
  const limite = AbortSignal.timeout(ESPERA_MAXIMA_MS)
  const respuesta = await fetch(ruta, {
    method: cuerpo ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json' },
    body: cuerpo && JSON.stringify(cuerpo),
    signal: senal ? AbortSignal.any([senal, limite]) : limite,
  })
  return { ok: respuesta.ok, datos: await respuesta.json() }
}

/**
 * Calcula una expresión. Nunca lanza: devuelve `{ resultado, registrado }` o
 * `{ error, registrado }`, con `error` listo para mostrar al usuario.
 */
export async function calcular(expresion, modoAngular, senal) {
  try {
    const { ok, datos } = await pedir('/api/calcular', { cuerpo: { expresion, modoAngular }, senal })
    if (ok && typeof datos.resultado === 'string') return datos
    return { error: datos.error?.mensaje || ERROR_CONEXION, registrado: datos.registrado }
  } catch {
    // Con el backend caído, el proxy responde un 5xx sin JSON: también es falta de conexión.
    return { error: ERROR_CONEXION }
  }
}
