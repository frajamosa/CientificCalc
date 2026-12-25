-- PILOTO-CALC / B-01: elimina la tabla accion_log y su índice.
-- ATENCIÓN: borra también todas las acciones registradas. Se puede ejecutar más de una vez.
-- Ejecutar con: psql -v ON_ERROR_STOP=1

BEGIN;

-- El índice, las restricciones y la secuencia de identidad se eliminan junto con la tabla.
-- Sin CASCADE a propósito: si otro objeto depende de la tabla, debe fallar y no borrarlo.
DROP TABLE IF EXISTS accion_log;

COMMIT;
