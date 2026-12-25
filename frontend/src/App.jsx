import { Pantalla } from './componentes/Pantalla.jsx'
import { Teclado } from './componentes/Teclado.jsx'
import { useCalculadora } from './useCalculadora.js'
import { useTecladoFisico } from './useTecladoFisico.js'

export function App() {
  const { estado, ejecutar } = useCalculadora()
  useTecladoFisico(ejecutar)

  return (
    <main className="pagina">
      <h1>Calculadora científica</h1>
      <div className="contenido">
        <div className="calculadora">
          <Pantalla estado={estado} />
          <Teclado estado={estado} ejecutar={ejecutar} />
        </div>
      </div>
    </main>
  )
}
