export function Pantalla({ estado }) {
  const { expresion, resultado, error, aviso, calculada, calculando, modoAngular, memoria } = estado
  return (
    <section className="pantalla" aria-label="Pantalla">
      <div className="indicadores">
        <span data-testid="indicador-modo">{modoAngular}</span>
        {memoria !== null && (
          <span className="indicador-memoria" data-testid="indicador-memoria" title={`Memoria: ${memoria}`}>
            M
          </span>
        )}
      </div>
      <div className="expresion" role="group" aria-label="Expresión" data-testid="expresion">
        {expresion}
      </div>
      <output
        className={calculada ? 'resultado' : 'resultado anterior'}
        aria-label="Resultado"
        aria-busy={calculando}
        data-testid="resultado"
      >
        {resultado}
      </output>
      <div className="mensajes">
        {error && <p className="error" role="alert">{error}</p>}
        {aviso && <p className="aviso" role="status">{aviso}</p>}
      </div>
    </section>
  )
}
