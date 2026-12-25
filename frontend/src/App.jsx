import { Historial } from './componentes/Historial.jsx'
import { Pantalla } from './componentes/Pantalla.jsx'
import { Teclado } from './componentes/Teclado.jsx'
import { useCalculadora } from './useCalculadora.js'
import { useHistorial } from './useHistorial.js'
import { useTecladoFisico } from './useTecladoFisico.js'

export function App() {
  const historial = useHistorial()
  const { estado, ejecutar } = useCalculadora({
    alRegistrar: historial.registrar,
    antesDeCalcular: historial.esperarRegistros,
    alCalcular: historial.actualizar,
  })
  useTecladoFisico(ejecutar)

  return (
    <main className="pagina">
      <h1>Calculadora científica</h1>
      <div className="contenido">
        <div className="calculadora">
          <Pantalla estado={estado} />
          <Teclado estado={estado} ejecutar={ejecutar} />
        </div>
        <Historial
          acciones={historial.acciones}
          noDisponible={historial.noDisponible}
          alReutilizar={(expresion) => ejecutar({ tipo: 'HISTORIAL_REUTILIZAR', expresion })}
        />
      </div>
    </main>
  )
}
