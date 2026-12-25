-- PILOTO-CALC / B-01: crea la tabla accion_log y su índice.
-- PostgreSQL 16. Se puede ejecutar más de una vez: si los objetos existen, no los toca.
-- Ejecutar con: psql -v ON_ERROR_STOP=1

BEGIN;

CREATE TABLE IF NOT EXISTS accion_log (
    id            bigint GENERATED ALWAYS AS IDENTITY,
    sesion_id     uuid        NOT NULL,
    tipo          text        NOT NULL,
    expresion     text,
    resultado     text,
    error         text,
    detalle       text,
    modo_angular  text,
    creado_en     timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT pk_accion_log PRIMARY KEY (id),
    CONSTRAINT ck_accion_log_tipo CHECK (tipo IN (
        'CALCULO',
        'LIMPIAR',
        'BORRAR',
        'CAMBIO_MODO',
        'MEMORIA_GUARDAR',
        'MEMORIA_SUMAR',
        'MEMORIA_RECUPERAR',
        'MEMORIA_LIMPIAR',
        'HISTORIAL_REUTILIZAR'
    )),
    CONSTRAINT ck_accion_log_modo_angular CHECK (modo_angular IN ('DEG', 'RAD'))
);

CREATE INDEX IF NOT EXISTS ix_accion_log_sesion_creado
    ON accion_log (sesion_id, creado_en DESC);

COMMENT ON TABLE accion_log IS 'Registro de cada acción del usuario en la calculadora (PILOTO-CALC)';

COMMIT;
