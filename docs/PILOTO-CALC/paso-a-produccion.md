# Paso a producción: calculadora científica (PILOTO-CALC)

> **Estado al 25-dic-2026.** Las cinco entregas están aprobadas por QA. **Falta la validación
> integrada final de QA** (tarea 4.1), en curso. Las ramas todavía no están integradas en
> `PILOTO-CALC-proyecto`; los archivos que cita este documento existirán juntos después de esa
> integración.
>
> **Pendiente de confirmar con los dueños:** se pidió a `dba`, `dev-back` y `dev-front` que
> confirmen el orden y los comandos de este documento, y todavía no responden. Los pasos 3 y 4 los
> ejecutó Documentación (sección 8), pero falta que `dev-front` confirme que `npm run preview` es
> la forma prevista de servir la interfaz, y que el `dba` diga si el rollback debe eliminar
> también el contenedor de la base.

## 1. Resumen

Sistema nuevo: una calculadora científica web que registra cada acción en una base de datos.

**Es un piloto local. No hay un ambiente real de despliegue previsto ni aprobado.** Este documento
describe cómo dejarlo funcionando en un equipo, que es lo único probado. Para un ambiente real
faltaría definir, como mínimo, cómo publicar la interfaz por HTTPS (ver sección 2) y las
credenciales de la base.

| Componente | Carpeta | Qué se instala | Commit aprobado |
|---|---|---|---|
| Base de datos | `docs/PILOTO-CALC/bd/` | Tabla `accion_log` en la base `calculadora` | `b6fa031` |
| Backend (API) | `backend/` | Servicio Node.js en el puerto `3001` | `26fc74e` |
| Frontend (interfaz) | `frontend/` | Aplicación web servida con Vite en el puerto `5173` | `34af9a9` |

## 2. Requisitos previos

| Requisito | Detalle |
|---|---|
| Docker | Para la base de datos local |
| PostgreSQL 16 | Imagen `postgres:16`. Probado con 16.16 |
| Node.js 24 o superior | Lo exige `backend/package.json`. Probado con 24.24.0 |
| Puertos libres | `55432` (base), `3001` (backend) y `5173` (frontend) |
| Código | El repositorio con las ramas integradas |
| Respaldo | No aplica: la base es nueva y el script solo crea objetos |
| Accesos y ventana | No aplican en el piloto local |

**La interfaz debe abrirse en `http://localhost:...` o por HTTPS.** Genera el identificador de
sesión con `crypto.randomUUID()`, que el navegador solo ofrece en esas condiciones. Si se abre por
`http://` con otra dirección (por ejemplo, la IP del equipo), ninguna llamada funcionaría. QA lo
dedujo del código; no está probado.

## 3. Orden entre componentes

1. Base de datos.
2. Backend. Usa la tabla para registrar.
3. Frontend. Necesita el backend para calcular.

El backend arranca aunque la base no esté disponible: calcula igual, avisa que no registró y
vuelve a registrar cuando la base responde, sin reiniciarlo. Aun así, el orden recomendado es el
indicado, para que nada quede sin registrar.

## 4. Pasos

Los comandos son de PowerShell. Los pasos 1 y 2 se ejecutan desde la raíz del repositorio.

### Paso 1. Crear la base de datos

Ejecuta el comando `docker run` de `docs/PILOTO-CALC/bd/B-01_LEEME.md`, sección «Levantar la base
local». No se copia aquí porque incluye la contraseña local de prueba.

- Resultado esperado: un contenedor `piloto-calc-pg` con la base `calculadora` y el usuario
  `calc`, publicado en `127.0.0.1:55432`.
- Verificación:

  ```powershell
  docker exec piloto-calc-pg pg_isready -h 127.0.0.1 -U calc -d calculadora
  ```

  Debe responder `accepting connections`. Puede tardar unos segundos.

### Paso 2. Crear la tabla `accion_log`

```powershell
docker cp docs/PILOTO-CALC/bd/. piloto-calc-pg:/tmp/bd
```

```powershell
docker exec piloto-calc-pg psql -v ON_ERROR_STOP=1 -U calc -d calculadora -f /tmp/bd/B-01_02_ejecucion.sql
```

- Resultado esperado: `BEGIN`, `CREATE TABLE`, `CREATE INDEX`, `COMMENT`, `COMMIT`. Tarda menos
  de un segundo.
- No hay script de backup (`B-01_01`): la ejecución solo crea objetos nuevos.
- El script se puede repetir sin error.
- Verificación:

  ```powershell
  docker exec piloto-calc-pg psql -U calc -d calculadora -c "\d accion_log"
  ```

  Debe mostrar las 9 columnas, `pk_accion_log`, `ix_accion_log_sesion_creado`,
  `ck_accion_log_tipo` y `ck_accion_log_modo_angular`.

En una base PostgreSQL 16 que no esté en Docker, el `dba` indica el mismo script con
`psql -v ON_ERROR_STOP=1 -U <usuario> -d <base> -f B-01_02_ejecucion.sql`.

### Paso 3. Levantar el backend

En una terminal, dentro de `backend/`:

```powershell
Copy-Item .env.example .env
```

```powershell
npm install
```

```powershell
npm start
```

- `.env.example` trae los valores de la base local de prueba. Si la base o el puerto son otros,
  edita `backend/.env` antes de `npm start` (sección 5).
- Resultado esperado: la consola muestra
  `API de la calculadora escuchando en http://localhost:3001`.
- La terminal queda ocupada por el servicio. Los fallos de registro aparecen en esa consola.
- Verificación: se hace desde la interfaz, en la sección 6.

### Paso 4. Levantar el frontend

En otra terminal, dentro de `frontend/`:

```powershell
npm install
```

```powershell
npm run build
```

```powershell
npm run preview
```

- Resultado esperado: la consola muestra `Local: http://localhost:5173/`. La interfaz reenvía las
  llamadas a `/api` al backend en `http://localhost:3001`.
- Si el puerto `5173` está ocupado, el comando falla en vez de usar otro.
- Para otro puerto u otro backend: copia `frontend/.env.example` como `frontend/.env` y cambia
  `PUERTO_FRONTEND` y `URL_BACKEND` antes de `npm run preview`.
- Para desarrollo se usa `npm run dev` en lugar de `build` y `preview`.

## 5. Variables de configuración

Todas son nuevas. Nunca se guardan valores secretos en el repositorio; la contraseña de los
archivos de ejemplo sirve solo para la base local de prueba.

| Componente | Variable | Valor por defecto o local | Dónde se define |
|---|---|---|---|
| Backend | `PORT` | `3001` | `backend/.env` (ejemplo en `backend/.env.example`) |
| Backend | `PGHOST` | `127.0.0.1` | `backend/.env` |
| Backend | `PGPORT` | `55432` | `backend/.env` |
| Backend | `PGDATABASE` | `calculadora` | `backend/.env` |
| Backend | `PGUSER` | `calc` | `backend/.env` |
| Backend | `PGPASSWORD` | No se escribe aquí | `backend/.env` |
| Frontend | `PUERTO_FRONTEND` | `5173` | `frontend/.env` (ejemplo en `frontend/.env.example`) |
| Frontend | `URL_BACKEND` | `http://localhost:3001` | `frontend/.env` |

Los archivos `.env` no se suben al repositorio (`.gitignore`).

## 6. Verificación posterior

1. Abre `http://localhost:5173`. Debe verse la calculadora, con el historial vacío y el texto
   «Aquí aparecerán tus cálculos.».
2. Calcula `2+3`. Debe mostrar `5`, **sin** el aviso «El cálculo no quedó registrado».
3. El cálculo debe aparecer en el panel de historial.
4. Pulsa `C`. Debe aparecer «Limpiar todo» en el historial.
5. Comprueba las filas en la base:

   ```powershell
   docker exec piloto-calc-pg psql -U calc -d calculadora -c "SELECT tipo, expresion, resultado FROM accion_log ORDER BY creado_en DESC, id DESC LIMIT 5"
   ```

   Deben aparecer una fila `LIMPIAR` y una fila `CALCULO` con `2+3` y `5`.

| Si ves esto | Causa probable |
|---|---|
| «No se pudo conectar con el servidor. Intenta de nuevo.» | El backend no está levantado, o `URL_BACKEND` no apunta a él |
| «El cálculo no quedó registrado» o «El historial no está disponible en este momento.» | El backend no llega a la base: revisa el contenedor y las variables `PG*` |

## 7. Plan de rollback

En orden inverso al despliegue:

1. Detén el frontend: `Ctrl+C` en su terminal.
2. Detén el backend: `Ctrl+C` en su terminal.
3. **Solo si hay que retirar la tabla.** Este paso borra todas las acciones registradas. Para
   conservarlas, respáldalas antes con `pg_dump -t accion_log`.

   ```powershell
   docker exec piloto-calc-pg psql -v ON_ERROR_STOP=1 -U calc -d calculadora -f /tmp/bd/B-01_03_rollback.sql
   ```

   - Resultado esperado: `BEGIN`, `DROP TABLE`, `COMMIT`.
   - Verificación: `\d accion_log` responde que no encuentra la relación.
   - Conviene tener el backend detenido: el script toma un bloqueo exclusivo sobre la tabla.
   - El script se puede repetir sin error.

El backend y el frontend no dejan datos fuera de la tabla.

**Pendiente:** este plan no elimina el contenedor `piloto-calc-pg` creado en el paso 1. Si debe
eliminarse y con qué comando lo confirma el `dba`.

## 8. Cómo se comprobó este documento

| Parte | Quién lo ejecutó |
|---|---|
| Pasos 1 y 2, y rollback de la tabla | `dba` y QA (informe de B-01), en contenedores propios. Documentación no los repitió |
| Pasos 3 y 4 | Documentación, el 25-dic-2026, sobre la unión de los tres commits aprobados, con Node.js 24.24.0. Se usaron los puertos `3201` y `5373` en lugar de los de por defecto |
| Verificación 1 a 4 | Documentación, en esa misma ejecución |
| Verificación 5 | Documentación comprobó las filas a través de la API (`GET /api/historial`), no con ese comando |

## 9. Responsables

Por indicar por Francisco.
