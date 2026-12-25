const CLAVE = 'calculadora.sesionId'

/**
 * Identificador de la sesión. `sessionStorage` lo conserva mientras la pestaña
 * esté abierta, también si se recarga la página.
 */
export function obtenerSesionId() {
  let id = sessionStorage.getItem(CLAVE)
  if (!id) {
    id = crypto.randomUUID()
    sessionStorage.setItem(CLAVE, id)
  }
  return id
}
