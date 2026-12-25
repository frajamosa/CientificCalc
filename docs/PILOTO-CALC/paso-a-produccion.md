# Paso a producción: calculadora científica (PILOTO-CALC)

> **BORRADOR al 25-dic-2026. No usar para desplegar todavía.**
> - Aprobado por QA y comprobado: base de datos (B-01) e interfaz (E-03 y E-04).
> - **Falta el backend** (E-01 y E-02 siguen en QA): sus pasos están marcados «PENDIENTE».
> - Falta que `dba`, `dev-back` y `dev-front` confirmen el orden y los comandos finales.
> - Las ramas todavía no están integradas en `PILOTO-CALC-proyecto`.

## 1. Resumen

Sistema nuevo: una calculadora científica web que registra cada acción en una base de datos.

**Es un piloto local. No hay un ambiente real de despliegue previsto ni aprobado.** Este documento
describe cómo dejarlo funcionando en un equipo, que es lo único probado.

| Componente | Carpeta | Qué se instala |
|---|---|---|
| Base de datos | `docs/PILOTO-CALC/bd/` | Tabla `accion_log` en la base `calculadora` |
| Backend (API) | `backend/` | PENDIENTE |
| Frontend (interfaz) | `frontend/` | Aplicación web servida con Vite |

## 2. Requisitos previos

| Requisito | Detalle |
|---|---|
| Docker | Para la base de datos local |
| PostgreSQL 16 | Imagen `postgres:16`. Probado con 16.16 |
| Node.js 24 | Según la especificación. Versión mínima real del frontend: sin verificar |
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
2. Backend. Necesita la tabla para registrar.
3. Frontend. Necesita el backend para calcular.

## 4. Pasos

Los comandos son de PowerShell y se ejecutan desde la raíz del repositorio, salvo que se indique
otra carpeta.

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

**PENDIENTE.** Se completa cuando QA apruebe E-01 y E-02 y `dev-back` confirme los comandos.

### Paso 4. Levantar el frontend

Dentro de `frontend/`:

```powershell
npm install
```

```powershell
npm run build
```

```powershell
npm run preview
```

- Resultado esperado: la interfaz queda en `http://localhost:5173` y reenvía las llamadas a
  `/api` al backend en `http://localhost:3001`.
- Si el puerto `5173` está ocupado, el comando falla en vez de usar otro.
- Para desarrollo se usa `npm run dev` en lugar de `build` y `preview`.
- Pendiente de confirmar con `dev-front`: si `npm run preview` es la forma prevista de servir la
  interfaz. No hay otra forma probada.

## 5. Variables de configuración

Nunca se guardan valores secretos en el repositorio.

| Componente | Variable | Valor por defecto | Dónde se define |
|---|---|---|---|
| Frontend | `PUERTO_FRONTEND` | `5173` | `frontend/.env` (ejemplo en `frontend/.env.example`) |
| Frontend | `URL_BACKEND` | `http://localhost:3001` | `frontend/.env` |
| Backend | `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD` | PENDIENTE de confirmar con E-02 | `backend/.env` (ejemplo en `backend/.env.example`) |

Valores locales de conexión a la base: `docs/PILOTO-CALC/bd/B-01_LEEME.md`, sección «Conexión».

## 6. Verificación posterior

1. Abrir `http://localhost:5173`. Debe verse la calculadora, con el historial vacío.
2. Calcular `2+3`. Debe mostrar `5`, sin el aviso «El cálculo no quedó registrado».
3. El cálculo debe aparecer en el panel de historial.
4. Pulsar `C`. Debe aparecer «Limpiar todo» en el historial.
5. Comprobar las filas en la base:

   ```powershell
   docker exec piloto-calc-pg psql -U calc -d calculadora -c "SELECT tipo, expresion, resultado FROM accion_log ORDER BY creado_en DESC, id DESC LIMIT 5"
   ```

Los pasos 2 a 5 dependen del backend: se confirman cuando esté aprobado.

## 7. Plan de rollback

En orden inverso al despliegue:

1. Detener el frontend (`Ctrl+C` en su terminal).
2. Detener el backend. PENDIENTE.
3. **Solo si hay que retirar la tabla.** Este paso borra todas las acciones registradas. Para
   conservarlas, respáldalas antes con `pg_dump -t accion_log`.

   ```powershell
   docker exec piloto-calc-pg psql -v ON_ERROR_STOP=1 -U calc -d calculadora -f /tmp/bd/B-01_03_rollback.sql
   ```

   - Resultado esperado: `BEGIN`, `DROP TABLE`, `COMMIT`.
   - Verificación: `\d accion_log` responde que no encuentra la relación.
   - El backend debe estar detenido: el script toma un bloqueo exclusivo sobre la tabla.
   - El script se puede repetir sin error.

## 8. Responsables

Por indicar por Francisco.
