# B-01 — Tabla `accion_log`

Crea la tabla donde queda registrada cada acción del usuario, con sus restricciones y un índice
para consultar el historial por sesión. Cubre el requisito «Estructura de la tabla de registro»
de la spec `registro-acciones`.

## Archivos, en orden

| Archivo | Qué hace |
|---|---|
| `B-01_02_ejecucion.sql` | Crea la tabla `accion_log` y el índice `ix_accion_log_sesion_creado` |
| `B-01_03_rollback.sql` | Elimina la tabla (y con ella índice, restricciones y secuencia) |

No hay `B-01_01_backup.sql`: la ejecución solo crea objetos nuevos, no modifica ni borra datos.

- **Tiempo estimado:** menos de 1 segundo cada script.
- **Bloqueos:** la ejecución no bloquea nada existente en una base nueva. El rollback toma un
  bloqueo exclusivo sobre `accion_log`; conviene detener antes el backend.
- **Reejecución:** ambos scripts se pueden repetir sin error. Si ya existiera una tabla
  `accion_log` distinta, la ejecución no la corrige: hay que revisar el esquema con `\d accion_log`.
- **Atención:** el rollback borra también todas las acciones registradas. Si hay que
  conservarlas, respáldalas antes con `pg_dump -t accion_log`.

## Levantar la base local

PostgreSQL 16 en Docker. Desde la raíz del repo, en PowerShell:

```powershell
docker run -d --name piloto-calc-pg -p 127.0.0.1:55432:5432 -e POSTGRES_DB=calculadora -e POSTGRES_USER=calc -e POSTGRES_PASSWORD=calc_local postgres:16
```

Espera unos segundos hasta que este comando responda `accepting connections`:

```powershell
docker exec piloto-calc-pg pg_isready -h 127.0.0.1 -U calc -d calculadora
```

Copia los scripts y ejecuta:

```powershell
docker cp docs/PILOTO-CALC/bd/. piloto-calc-pg:/tmp/bd
docker exec piloto-calc-pg psql -v ON_ERROR_STOP=1 -U calc -d calculadora -f /tmp/bd/B-01_02_ejecucion.sql
```

Rollback, solo si hace falta:

```powershell
docker exec piloto-calc-pg psql -v ON_ERROR_STOP=1 -U calc -d calculadora -f /tmp/bd/B-01_03_rollback.sql
```

Para otra base aislada (por ejemplo la de QA) usa los mismos comandos cambiando el nombre por
`piloto-calc-pg-qa` y el puerto de host por `55433`.

### Conexión

| Variable | Valor local |
|---|---|
| `PGHOST` | `127.0.0.1` |
| `PGPORT` | `55432` |
| `PGDATABASE` | `calculadora` |
| `PGUSER` | `calc` |
| `PGPASSWORD` | `calc_local` (solo para esta base local de prueba) |

El contenedor `piloto-calc-pg` lo administra el chat `dba` y lo usa `dev-back`: no lo detengas ni
ejecutes el rollback en él sin avisar.

## Tabla

| Columna | Tipo | Obligatoria | Nota |
|---|---|---|---|
| `id` | `bigint`, identidad | sí | Clave primaria. La genera la base; no se envía en el `INSERT` |
| `sesion_id` | `uuid` | sí | |
| `tipo` | `text` | sí | `CALCULO`, `LIMPIAR`, `BORRAR`, `CAMBIO_MODO`, `MEMORIA_GUARDAR`, `MEMORIA_SUMAR`, `MEMORIA_RECUPERAR`, `MEMORIA_LIMPIAR`, `HISTORIAL_REUTILIZAR` |
| `expresion` | `text` | no | |
| `resultado` | `text` | no | |
| `error` | `text` | no | Código de error |
| `detalle` | `text` | no | El máximo de 200 caracteres lo valida la API |
| `modo_angular` | `text` | no | `DEG` o `RAD` |
| `creado_en` | `timestamptz` | sí | Por defecto `now()` |

Para quien programa contra la tabla:

- El driver `pg` de Node devuelve `bigint` como texto (`"12"`).
- Para el historial conviene `ORDER BY creado_en DESC, id DESC`: el `id` desempata si dos filas
  tienen la misma fecha. La consulta usa el índice igual.

## Verificar el resultado

```powershell
docker exec piloto-calc-pg psql -U calc -d calculadora -c "\d accion_log"
```

Debe mostrar las 9 columnas, `pk_accion_log`, `ix_accion_log_sesion_creado` y las restricciones
`ck_accion_log_tipo` y `ck_accion_log_modo_angular`.

## Evidencia de pruebas

Ciclo completo en `piloto-calc-pg`, PostgreSQL 16.16, el 2026-12-25. El esquema se comparó con `pg_dump -s`,
sin las líneas `\restrict`, que cambian en cada volcado. El plan del índice se midió con 20.011 filas ficticias en 201 sesiones.

```text
## 1 estado inicial
objetos en public: 0
## 2 ejecucion
BEGIN
CREATE TABLE
CREATE INDEX
COMMENT
COMMIT
salida=0
                                   Table "public.accion_log"
    Column    |           Type           | Collation | Nullable |           Default
--------------+--------------------------+-----------+----------+------------------------------
 id           | bigint                   |           | not null | generated always as identity
 sesion_id    | uuid                     |           | not null |
 tipo         | text                     |           | not null |
 expresion    | text                     |           |          |
 resultado    | text                     |           |          |
 error        | text                     |           |          |
 detalle      | text                     |           |          |
 modo_angular | text                     |           |          |
 creado_en    | timestamp with time zone |           | not null | now()
Indexes:
    "pk_accion_log" PRIMARY KEY, btree (id)
    "ix_accion_log_sesion_creado" btree (sesion_id, creado_en DESC)
Check constraints:
    "ck_accion_log_modo_angular" CHECK (modo_angular = ANY (ARRAY['DEG'::text, 'RAD'::text]))
    "ck_accion_log_tipo" CHECK (tipo = ANY (ARRAY['CALCULO'::text, 'LIMPIAR'::text, 'BORRAR'::text, 'CAMBIO_MODO'::text, 'MEMORIA_GUARDAR'::text, 'MEMORIA_SUMAR'::text, 'MEMORIA_RECUPERAR'::text, 'MEMORIA_LIMPIAR'::text, 'HISTORIAL_REUTILIZAR'::text]))

## tipos permitidos
INSERT 0 9
 id |  tipo   | expresion | resultado |       error       | modo_angular | con_fecha
----+---------+-----------+-----------+-------------------+--------------+-----------
 10 | CALCULO | 2+2       | 4         |                   | DEG          | t
 11 | CALCULO | 5/0       |           | DIVISION_POR_CERO | RAD          | t
(2 rows)

INSERT 0 2
## rechazos
ERROR:  new row for relation "accion_log" violates check constraint "ck_accion_log_tipo"
ERROR:  new row for relation "accion_log" violates check constraint "ck_accion_log_modo_angular"
ERROR:  null value in column "sesion_id" of relation "accion_log" violates not-null constraint
ERROR:  invalid input syntax for type uuid: "no-uuid"
ERROR:  null value in column "tipo" of relation "accion_log" violates not-null constraint
## volumen e indice
INSERT 0 20000
ANALYZE
                                                    QUERY PLAN
-------------------------------------------------------------------------------------------------------------------
 Limit (actual time=0.102..0.105 rows=20 loops=1)
   ->  Incremental Sort (actual time=0.101..0.103 rows=20 loops=1)
         Sort Key: creado_en DESC, id DESC
         Presorted Key: creado_en
         Full-sort Groups: 1  Sort Method: quicksort  Average Memory: 27kB  Peak Memory: 27kB
         ->  Index Scan using ix_accion_log_sesion_creado on accion_log (actual time=0.015..0.063 rows=21 loops=1)
               Index Cond: (sesion_id = '00000000-0000-4000-8000-000000000007'::uuid)
 Planning Time: 0.355 ms
 Execution Time: 0.128 ms
(9 rows)

## 3 segunda ejecucion
BEGIN
CREATE TABLE
NOTICE:  relation "accion_log" already exists, skipping
NOTICE:  relation "ix_accion_log_sesion_creado" already exists, skipping
CREATE INDEX
COMMENT
COMMIT
salida=0
filas antes/despues: 20011 / 20011
esquema sin cambios
## 4 rollback
BEGIN
DROP TABLE
COMMIT
salida=0
objetos en public: 0
esquema identico al inicial
## rollback repetido
BEGIN
DROP TABLE
NOTICE:  table "accion_log" does not exist, skipping
COMMIT
salida=0
## 5 ejecucion tras rollback
BEGIN
CREATE TABLE
CREATE INDEX
COMMENT
COMMIT
salida=0
esquema igual al del paso 2
filas: 0
```
