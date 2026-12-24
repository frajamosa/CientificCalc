## Why

Se necesita una calculadora científica web cuyo uso quede auditado: cada acción que haga el usuario debe quedar registrada en base de datos. Es además el proyecto piloto del skill `equipo-proyecto` (ID `PILOTO-CALC`).

## What Changes

- Nueva API backend que evalúa expresiones científicas y registra cada acción en PostgreSQL.
- Nueva interfaz web de calculadora científica que usa esa API.
- Nueva tabla `accion_log` con sus scripts de ejecución y rollback.

## Capabilities

### New Capabilities
- `calculo-cientifico`: evaluación de expresiones matemáticas científicas en el backend.
- `registro-acciones`: registro en base de datos de cada acción del usuario y consulta del historial.
- `interfaz-calculadora`: interfaz web de la calculadora científica.

### Modified Capabilities

Ninguna.

## Impact

- Código nuevo en `backend/` y `frontend/`.
- Base de datos PostgreSQL nueva (`calculadora`), tabla `accion_log`.
- Fuera de alcance: autenticación de usuarios, despliegue a un ambiente real, gráficos de funciones.
