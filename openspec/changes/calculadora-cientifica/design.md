## Context

Proyecto nuevo y piloto del skill `equipo-proyecto`. No hay código previo. Trabajan en paralelo un chat de backend, uno de frontend y un DBA, con QA y Documentación.

## Goals / Non-Goals

**Goals:** calculadora científica web funcional; cada acción registrada en PostgreSQL; todo ejecutable en local.

**Non-Goals:** autenticación, despliegue real, gráficos, internacionalización.

## Decisions

- **Estructura del repo:** `backend/` (API), `frontend/` (interfaz), `docs/PILOTO-CALC/bd/` (scripts de BD). Cada chat escribe solo en su carpeta.
- **Backend:** Node.js 24, JavaScript ESM, Express, driver `pg`. Pruebas con Vitest + Supertest. Puerto `3001`.
- **Evaluación de expresiones:** la librería `mathjs` solo analiza la sintaxis; el cálculo recorre el árbol con código propio y una lista blanca (solo las funciones y constantes de la especificación), nunca `eval`. `log` es base 10 y `ln` natural. La lógica de cálculo vive en un módulo puro, separado de Express, para probarla sin servidor.
- **Frontend:** React + Vite (JavaScript). Puerto `5173`, con proxy de `/api` al backend. Pruebas con Vitest + Testing Library. La interfaz muestra `×`, `÷`, `π`, `√` y las traduce a `*`, `/`, `pi`, `sqrt(` antes de llamar a la API.
- **Base de datos:** PostgreSQL 16 en Docker. Contenedor `piloto-calc-pg`, puerto de host `55432`, base `calculadora`, usuario `calc`. La conexión del backend sale de variables de entorno (`PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD`), con ejemplo en `backend/.env.example`. La contraseña local de prueba va solo en `.env.example` y en el LEEME del DBA.
- **Registro tolerante a fallos:** el cálculo se resuelve primero y el registro después; si el registro falla, se responde con `registrado: false`.
- **Contrato de la API:** es el definido en las specs `calculo-cientifico` y `registro-acciones`; backend y frontend programan contra ese contrato.

## Risks / Trade-offs

- [Frontend y backend avanzan en paralelo] → el contrato está fijado en las specs; el frontend puede simular la API en sus pruebas.
- [El backend necesita la tabla] → el DBA entrega primero el esquema.
