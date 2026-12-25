import { crearApp } from './app.js'
import { crearRegistro } from './registro.js'

const puerto = Number(process.env.PORT ?? 3001)

const servidor = crearApp({ registro: crearRegistro() }).listen(puerto, (error) => {
  if (error) {
    console.error(`No se pudo iniciar el servidor en el puerto ${puerto}:`, error.message)
    process.exit(1)
  }
  console.log(`API de la calculadora escuchando en http://localhost:${servidor.address().port}`)
})
