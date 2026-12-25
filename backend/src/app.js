import express from 'express'
import { calcular } from './calculo.js'
import { ErrorApi, ErrorCalculo, peticionInvalida } from './errores.js'
import { validarCalculo } from './validacion.js'

const cuerpoError = ({ codigo, message }) => ({ error: { codigo, mensaje: message } })

/** Crea la aplicación Express, sin ponerla a escuchar. */
export function crearApp() {
  const app = express()
  app.disable('x-powered-by')
  app.use(express.json())

  app.post('/api/calcular', (req, res) => {
    const { expresion, modoAngular } = validarCalculo(req.body)
    // El registro en base de datos llega con la entrega E-02.
    const registrado = false
    try {
      res.json({ resultado: calcular(expresion, modoAngular), registrado })
    } catch (error) {
      if (!(error instanceof ErrorCalculo)) throw error
      res.status(error.estado).json({ ...cuerpoError(error), registrado })
    }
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
