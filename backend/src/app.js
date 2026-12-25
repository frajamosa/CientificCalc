import express from 'express'
import { calcular } from './calculo.js'
import { ErrorApi, ErrorCalculo, peticionInvalida } from './errores.js'
import { registroNoDisponible } from './registro.js'
import { validarAccion, validarCalculo, validarLimite, validarSesion } from './validacion.js'

const cuerpoError = ({ codigo, message }) => ({ error: { codigo, mensaje: message } })

const errorRegistro = () =>
  new ErrorApi('REGISTRO_NO_DISPONIBLE', 'El registro de acciones no está disponible en este momento.', 503)

/** Calcula sin lanzar los errores previstos: devuelve el resultado o el error de cálculo. */
function intentarCalculo(expresion, modoAngular) {
  try {
    return { resultado: calcular(expresion, modoAngular) }
  } catch (error) {
    if (error instanceof ErrorCalculo) return { error }
    throw error
  }
}

/**
 * Crea la aplicación Express, sin ponerla a escuchar.
 * @param {object} [dependencias]
 * @param {object} [dependencias.registro] acceso a accion_log (ver registro.js)
 */
export function crearApp({ registro = registroNoDisponible } = {}) {
  const app = express()
  app.disable('x-powered-by')

  // La sesión se revisa antes de leer el cuerpo: sin ella, la petición no se procesa.
  app.use(['/api/calcular', '/api/acciones', '/api/historial'], (req, res, next) => {
    res.locals.sesionId = validarSesion(req.get('X-Sesion-Id'))
    res.set('Cache-Control', 'no-store')
    next()
  })
  app.use(express.json())

  app.post('/api/calcular', async (req, res) => {
    const { expresion, modoAngular } = validarCalculo(req.body)
    const { resultado, error } = intentarCalculo(expresion, modoAngular)
    // El cálculo ya está resuelto: si el registro falla, solo cambia `registrado`.
    const registrado = await registro
      .registrar({
        sesionId: res.locals.sesionId,
        tipo: 'CALCULO',
        expresion,
        modoAngular,
        resultado,
        error: error?.codigo,
      })
      .then(() => true, () => false)

    if (error) {
      res.status(error.estado).json({ ...cuerpoError(error), registrado })
    } else {
      res.json({ resultado, registrado })
    }
  })

  app.post('/api/acciones', async (req, res) => {
    const accion = validarAccion(req.body)
    await registro.registrar({ sesionId: res.locals.sesionId, ...accion }).catch(() => {
      throw errorRegistro()
    })
    res.status(201).json({ registrado: true })
  })

  app.get('/api/historial', async (req, res) => {
    const limite = validarLimite(req.query.limite)
    const acciones = await registro.historial(res.locals.sesionId, limite).catch(() => {
      throw errorRegistro()
    })
    res.json({ acciones })
  })

  app.use((req, res) => {
    res.status(404).json(cuerpoError(new ErrorApi('RUTA_NO_ENCONTRADA', 'La ruta pedida no existe.')))
  })

  // Express reconoce el manejador de errores por sus cuatro parámetros.
  app.use((error, req, res, _next) => {
    if (error instanceof ErrorApi) {
      return res.status(error.estado).json(cuerpoError(error))
    }
    // Errores 4xx de express.json(): JSON mal formado, cuerpo demasiado grande, etc.
    if (error.status >= 400 && error.status < 500) {
      return res.status(400).json(cuerpoError(peticionInvalida('La petición no trae un JSON válido.')))
    }
    console.error('Error inesperado:', error)
    res.status(500).json(cuerpoError(new ErrorApi('ERROR_INTERNO', 'Ocurrió un error inesperado.')))
  })

  return app
}
