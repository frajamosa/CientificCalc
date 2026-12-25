# Paso a producción: calculadora científica (PILOTO-CALC)

> **Estado al 25-dic-2026.** Las cinco entregas y la validación integrada final están aprobadas
> por QA (`qa/4.1-integrada.md` en la carpeta de equipo, árbol `36142fa`). `dba`, `dev-back` y
> `dev-front` confirmaron el orden y los comandos de este documento. Las ramas están integradas en
> `PILOTO-CALC-proyecto` desde el commit `944568e`: los archivos que cita este documento están
> todos en esa rama.

## 1. Resumen

Sistema nuevo: una calculadora científica web que registra cada acción en una base de datos.

**Es un piloto local. No hay un ambiente real de despliegue previsto ni aprobado.** Las secciones
2 a 7 describen cómo dejarlo funcionando en un equipo, que es lo único probado. Lo que cambiaría
en un ambiente real está en la sección 8.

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
| Node.js 24.15 o superior, de la rama 24 | Probado solo con 24.24.0 |
| Puertos libres | `55432` (base), `3001` (backend) y `5173` (frontend) |
| Código | El repositorio en la rama `PILOTO-CALC-proyecto`, del commit `944568e` en adelante |
| Respaldo | No aplica: la base es nueva y el script solo crea objetos |
| Accesos y ventana | No aplican en el piloto local |

Dos advertencias:

- **La interfaz debe abrirse en `http://localhost:...` o por HTTPS.** Genera el identificador de
  sesión con `crypto.randomUUID()`, que el navegador solo ofrece en esas condiciones. Si se abre
  por `http://` con otra dirección (por ejemplo, la IP del equipo), ninguna llamada funcionaría.
  No está probado; se deduce de cómo funciona esa función.
- **La API no tiene autenticación y escucha en todas las interfaces de red del equipo**, no solo
  en `localhost`. La autenticación está fuera del alcance del proyecto.

## 3. Orden entre componentes

1. Base de datos.
2. Backend. Usa la tabla para registrar.
3. Frontend. Necesita el backend para calcular.

El backend arranca aunque la base no esté disponible: calcula igual, avisa que no registró y
vuelve a registrar cuando la base responde, sin reiniciarlo. Aun así, el orden recomendado es el
indicado, para que nada quede sin registrar.

## 4. Pasos

Los comandos son de PowerShell. Los pasos 1 y 2 se ejecutan desde la raíz del repositorio y
valen solo para la base local en Docker.

### Paso 1. Crear la base de datos local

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

### Paso 3. Levantar el backend

En una terminal, dentro de `backend/`:

```powershell
Copy-Item .env.example .env
```

```powershell
npm ci
```

```powershell
npm start
```

- **Revisa los valores de `backend/.env` antes de `npm start`.** Los de `.env.example` son solo
  los de la base local de prueba. El archivo `.env` nunca se sube al repositorio.
- Una variable que ya existe en el entorno le gana a la de `.env`.
- `npm ci` instala exactamente las versiones de `package-lock.json`.
- Resultado esperado: la consola muestra
  `API de la calculadora escuchando en http://localhost:3001` (el puerto es el de `PORT`).
  **Ese mensaje no confirma la conexión con la base.**
- La terminal queda ocupada por el servicio. Los fallos de registro aparecen en esa consola.
- Verificación, en otra terminal:

  ```powershell
  Invoke-RestMethod -Method Post -Uri http://localhost:3001/api/calcular -Headers @{ 'X-Sesion-Id' = [guid]::NewGuid().ToString() } -ContentType 'application/json' -Body '{"expresion":"2+2"}'
  ```

  Debe responder `resultado` igual a `4` y `registrado` igual a `True`. **`registrado` en `True`
  es lo que confirma la conexión con la base y la tabla.**
- Si faltan las variables `PG*` o la base no responde, el backend arranca igual, pero los
  cálculos salen con `registrado` en `False`, y las acciones y el historial responden `503`.

### Paso 4. Levantar el frontend

En otra terminal, dentro de `frontend/`:

```powershell
npm ci
```

```powershell
npm run build
```

```powershell
npm run preview
```

- Resultado esperado: la consola muestra `Local: http://localhost:5173/`. La interfaz reenvía las
  llamadas a `/api` al backend en `http://localhost:3001`.
- Si el puerto `5173` está ocupado, el comando termina con un error («Port … is already in use»)
  en vez de usar otro.
- Para otro puerto u otro backend: copia `frontend/.env.example` como `frontend/.env` y cambia
  `PUERTO_FRONTEND` y `URL_BACKEND`. Después de editar `.env` hay que reiniciar `npm run preview`;
  no hace falta compilar de nuevo.
- `npm run preview` es la forma prevista para el piloto local: sirve la versión compilada.
  **No es un servidor de producción** (sección 8). `npm run dev` es solo para desarrollar.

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

**No ejecutes `npm run test:integracion` contra una base con datos reales.** Esas pruebas escriben
en la base configurada y al final borran solo sus propias filas: son para la base local.

## 7. Plan de rollback

En orden inverso al despliegue:

1. Detén el frontend: `Ctrl+C` en su terminal.
2. Detén el backend: `Ctrl+C` en su terminal.
3. **Solo si hay que retirar la tabla.** El script borra todas las acciones registradas.

   Primero, si hay que conservarlas, respáldalas. El archivo queda con la tabla completa,
   estructura y datos:

   ```powershell
   docker exec piloto-calc-pg pg_dump -U calc -d calculadora -t accion_log -f /tmp/accion_log_respaldo.sql
   ```

   ```powershell
   docker cp piloto-calc-pg:/tmp/accion_log_respaldo.sql .
   ```

   Después, ejecuta el rollback:

   ```powershell
   docker exec piloto-calc-pg psql -v ON_ERROR_STOP=1 -U calc -d calculadora -f /tmp/bd/B-01_03_rollback.sql
   ```

   - Resultado esperado: `BEGIN`, `DROP TABLE`, `COMMIT`.
   - Verificación: `\d accion_log` responde que no encuentra la relación.
   - Conviene tener el backend detenido: el script toma un bloqueo exclusivo sobre la tabla.
   - El script se puede repetir sin error.
   - El `dba` probó que el respaldo se genera. **Restaurarlo no está probado.**

El backend y el frontend no dejan datos fuera de la tabla.

### Limpieza local opcional

El rollback no elimina el contenedor `piloto-calc-pg` del paso 1. Eliminarlo es una limpieza
aparte y opcional, y no reemplaza al rollback.

**Borra la base local completa, con todas las acciones registradas, y no se puede deshacer.** Es
solo para la base local, nunca para un ambiente real. Si hay que conservar los datos, haz antes
el respaldo de la sección 7 (`pg_dump` y `docker cp`).

```powershell
docker rm -f -v piloto-calc-pg
```

- La opción `-v` elimina también el volumen anónimo donde el contenedor guarda los datos. Sin
  ella, ese volumen queda huérfano en Docker.
- El `dba` lo probó en un contenedor desechable creado con la misma imagen: se eliminaron el
  contenedor y su volumen. No se ejecutó sobre `piloto-calc-pg`.

## 8. Si algún día se despliega en un ambiente real

Nada de esto está hecho ni probado; el despliegue real está fuera del alcance del proyecto.

- **Base de datos:** no se crea el contenedor ni se usa la contraseña del LEEME. Quien despliega
  usa su PostgreSQL 16, su usuario y su base, y ejecuta los mismos scripts:
  `psql -v ON_ERROR_STOP=1 -U <usuario> -d <base> -f B-01_02_ejecucion.sql`, y para deshacer,
  `B-01_03_rollback.sql` de la misma forma.
- **Backend:** `backend/.env` con los valores propios del ambiente. Para solo ejecutar el servidor
  serviría `npm ci --omit=dev`, que `dev-back` no probó. Hay que resolver quién puede llegar a la
  API, porque no tiene autenticación.
- **Frontend:** se publica `frontend/dist` con un servidor web que además reenvíe `/api` al
  backend. La interfaz debe servirse por HTTPS.

## 9. Cómo se comprobó este documento

| Parte | Quién lo ejecutó |
|---|---|
| Pasos 1 y 2, y rollback de la tabla | `dba` y QA, en contenedores propios; QA los repitió desde cero en la validación integrada final. Documentación no los ejecutó |
| Respaldo previo al rollback | `dba` (generar el respaldo; no restaurarlo) |
| Pasos 3 y 4, con `npm ci` | Documentación, el 25-dic-2026, sobre la unión de los tres commits aprobados (árbol `36142fa`, el mismo que validó QA), con Node.js 24.24.0 y los puertos `3201` y `5373`. `dev-front` probó además `npm ci`, la compilación y `preview` |
| Verificación del paso 3 y verificación posterior 1 a 5 | Documentación, en esa misma ejecución |
| Limpieza local opcional | `dba`, en un contenedor desechable |
| Detener con `Ctrl+C` | No probado: los procesos se detuvieron por su identificador |

Sin verificar en todo el proyecto: `^` como tecla muerta en un teclado físico en español, el uso
desde otro equipo por HTTP y otros navegadores (solo se usó el navegador integrado y Edge).

## 10. Responsables

No definidos: es un piloto local sin despliegue previsto.
