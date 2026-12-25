import pg from 'pg'

const COLUMNAS = `id, tipo, expresion, resultado, error, modo_angular, detalle, creado_en`

// Con la base caída o sin responder, el usuario no debe esperar más que esto.
const TIEMPOS = { connectionTimeoutMillis: 2000, query_timeout: 3000 }

const aAccion = (fila) => ({
  id: Number(fila.id), // pg entrega los bigint como texto
  tipo: fila.tipo,
  expresion: fila.expresion,
  resultado: fila.resultado,
  error: fila.error,
  modoAngular: fila.modo_angular,
  detalle: fila.detalle,
  creadoEn: fila.creado_en.toISOString(),
})

/**
 * Acceso a la tabla accion_log. La conexión sale de las variables PG* del entorno;
 * `opciones` permite cambiarla en las pruebas. Las operaciones rechazan si la base falla.
 */
export function crearRegistro(opciones = {}) {
  const pool = new pg.Pool({ ...TIEMPOS, ...opciones })
  // Sin este manejador, perder una conexión inactiva botaría el proceso.
  pool.on('error', (error) => informar('Se perdió una conexión con la base', error))

  async function consultar(sql, valores) {
    try {
      return await pool.query(sql, valores)
    } catch (error) {
      informar('Falló una operación de registro', error)
      throw error
    }
  }

  return {
    async registrar({ sesionId, tipo, expresion, resultado, error, modoAngular, detalle }) {
      await consultar(
        `INSERT INTO accion_log (sesion_id, tipo, expresion, resultado, error, modo_angular, detalle)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [sesionId, tipo, expresion, resultado, error, modoAngular, detalle],
      )
    },

    async historial(sesionId, limite) {
      const { rows } = await consultar(
        `SELECT ${COLUMNAS} FROM accion_log
         WHERE sesion_id = $1 ORDER BY creado_en DESC, id DESC LIMIT $2`,
        [sesionId, limite],
      )
      return rows.map(aAccion)
    },

    cerrar: () => pool.end(),
  }
}

/** Registro para cuando no hay base configurada: toda operación rechaza. */
export const registroNoDisponible = {
  registrar: () => Promise.reject(new Error('No hay registro configurado')),
  historial: () => Promise.reject(new Error('No hay registro configurado')),
}

function informar(contexto, error) {
  console.error(`${contexto}: ${error.code ?? error.name} ${error.message}`)
}
