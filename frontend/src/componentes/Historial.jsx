import { aExpresionVisible } from '../logica/expresion.js'

const NOMBRES = {
  CALCULO: 'Cálculo',
  LIMPIAR: 'Limpiar todo',
  BORRAR: 'Borrar último',
  CAMBIO_MODO: 'Cambio de modo',
  MEMORIA_GUARDAR: 'Guardar en memoria',
  MEMORIA_SUMAR: 'Sumar a la memoria',
  MEMORIA_RECUPERAR: 'Recuperar memoria',
  MEMORIA_LIMPIAR: 'Limpiar memoria',
  HISTORIAL_REUTILIZAR: 'Reutilizar cálculo',
}

// El historial trae solo el código del error, no su mensaje.
const ERRORES = {
  EXPRESION_INVALIDA: 'Expresión no válida',
  DIVISION_POR_CERO: 'División por cero',
  FUERA_DE_DOMINIO: 'Valor fuera de dominio',
  RESULTADO_FUERA_DE_RANGO: 'Resultado fuera de rango',
}

const FORMATO_HORA = new Intl.DateTimeFormat('es-CL', { timeStyle: 'medium', hourCycle: 'h23' })

function Datos({ accion, conModo }) {
  return (
    <span className="entrada-datos">
      <span>
        {NOMBRES[accion.tipo] ?? accion.tipo}
        {conModo && ` · ${accion.modoAngular}`}
      </span>
      <time dateTime={accion.creadoEn}>{FORMATO_HORA.format(new Date(accion.creadoEn))}</time>
    </span>
  )
}

function Calculo({ accion, alReutilizar }) {
  const expresion = aExpresionVisible(accion.expresion)
  return (
    <button
      type="button"
      className="entrada"
      title="Usar esta expresión de nuevo"
      onClick={() => alReutilizar(expresion)}
    >
      <Datos accion={accion} conModo />
      <span className="entrada-expresion">{expresion}</span>
      {accion.error ? (
        <span className="entrada-resultado con-error">{ERRORES[accion.error] ?? accion.error}</span>
      ) : (
        <span className="entrada-resultado">= {accion.resultado}</span>
      )}
    </button>
  )
}

function OtraAccion({ accion }) {
  const { tipo, detalle } = accion
  return (
    <div className="entrada">
      <Datos accion={accion} />
      {detalle && <span>{tipo === 'HISTORIAL_REUTILIZAR' ? aExpresionVisible(detalle) : detalle}</span>}
    </div>
  )
}

export function Historial({ acciones, noDisponible, alReutilizar }) {
  return (
    <section className="historial" aria-labelledby="titulo-historial">
      <h2 id="titulo-historial">Historial</h2>
      {noDisponible && <p className="aviso-historial">El historial no está disponible en este momento.</p>}
      {!noDisponible && acciones.length === 0 && <p className="vacio">Aquí aparecerán tus cálculos.</p>}
      <ol>
        {acciones.map((accion) => (
          <li key={accion.id}>
            {accion.tipo === 'CALCULO' ? (
              <Calculo accion={accion} alReutilizar={alReutilizar} />
            ) : (
              <OtraAccion accion={accion} />
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}
