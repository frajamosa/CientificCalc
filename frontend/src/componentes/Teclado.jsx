const insertar = (texto, visible = texto, clase = '') => ({
  visible,
  clase,
  accion: { tipo: 'INSERTAR', texto },
})
const funcion = (nombre) => insertar(`${nombre}(`, nombre, 'cientifica')
const operador = (simbolo) => insertar(simbolo, simbolo, 'operador')

const MEMORIA = [
  { visible: 'MC', titulo: 'Limpiar memoria', accion: { tipo: 'MEMORIA_LIMPIAR' } },
  { visible: 'MR', titulo: 'Insertar el valor de memoria', accion: { tipo: 'MEMORIA_RECUPERAR' } },
  { visible: 'M+', titulo: 'Sumar el resultado a la memoria', accion: { tipo: 'MEMORIA_SUMAR' } },
  { visible: 'MS', titulo: 'Guardar el resultado en memoria', accion: { tipo: 'MEMORIA_GUARDAR' } },
]

const CIENTIFICAS = [
  ...['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'log', 'ln', 'exp', '√', 'abs'].map(funcion),
  insertar('!', '!', 'cientifica'),
  insertar('^', '^', 'cientifica'),
  insertar('π', 'π', 'cientifica'),
  insertar('e', 'e', 'cientifica'),
]

const BASICAS = [
  { visible: 'C', titulo: 'Limpiar todo', clase: 'borrado', accion: { tipo: 'LIMPIAR' } },
  { visible: '⌫', titulo: 'Borrar último', clase: 'borrado', accion: { tipo: 'BORRAR' } },
  insertar('('),
  insertar(')'),
  ...['7', '8', '9'].map((d) => insertar(d)),
  operador('÷'),
  ...['4', '5', '6'].map((d) => insertar(d)),
  operador('×'),
  ...['1', '2', '3'].map((d) => insertar(d)),
  operador('-'),
  insertar('0'),
  insertar('.'),
  { visible: '=', titulo: 'Calcular', clase: 'igual', accion: { tipo: 'CALCULAR' } },
  operador('+'),
]

function Grupo({ nombre, clase, teclas, ejecutar, sinEfecto = () => false }) {
  return (
    <div className={`grupo ${clase}`} role="group" aria-label={nombre}>
      {teclas.map(({ visible, titulo, clase: claseTecla = '', accion }) => (
        <button
          key={visible}
          type="button"
          className={`tecla ${claseTecla}`}
          title={titulo}
          aria-disabled={sinEfecto(accion.tipo) || undefined}
          onClick={() => ejecutar(accion)}
        >
          {visible}
        </button>
      ))}
    </div>
  )
}

export function Teclado({ estado, ejecutar }) {
  const { memoria, resultado, calculando, modoAngular } = estado
  // Se marca como no disponible sin bloquear el clic: si hay un cálculo en curso,
  // la acción espera el resultado en vez de perderse.
  const sinEfecto = (tipo) => {
    if (calculando) return false
    const usaMemoria = tipo === 'MEMORIA_LIMPIAR' || tipo === 'MEMORIA_RECUPERAR'
    return usaMemoria ? memoria === null : resultado === null
  }

  return (
    <div className="teclado">
      <div className="barra">
        <div className="modos" role="group" aria-label="Modo angular">
          {['DEG', 'RAD'].map((modo) => (
            <button
              key={modo}
              type="button"
              className="modo"
              title={modo === 'DEG' ? 'Usar grados' : 'Usar radianes'}
              aria-pressed={modo === modoAngular}
              onClick={() => ejecutar({ tipo: 'CAMBIO_MODO', modo })}
            >
              {modo}
            </button>
          ))}
        </div>
        <Grupo nombre="Memoria" clase="memoria" teclas={MEMORIA} ejecutar={ejecutar} sinEfecto={sinEfecto} />
      </div>
      <div className="teclas">
        <Grupo nombre="Funciones científicas" clase="cientificas" teclas={CIENTIFICAS} ejecutar={ejecutar} />
        <Grupo nombre="Números y operadores" clase="basicas" teclas={BASICAS} ejecutar={ejecutar} />
      </div>
    </div>
  )
}
