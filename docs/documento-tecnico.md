# Documento técnico: calculadora científica

> **Estado al 25-dic-2026: solo la base de datos (B-01) está construida y aprobada por QA.**
> El backend y el frontend todavía no existen. Lo marcado 🔲 viene de la especificación aprobada
> (`openspec/changes/calculadora-cientifica/`, commit `927fdb2`) y describe lo que el sistema
> **deberá** hacer. Cada sección se comprueba contra el código cuando QA aprueba su entrega.

## Estado de las entregas

Marcas usadas en cada sección:

- 🔲 **Especificado:** está en la especificación aprobada; no está aprobado por QA.
- ✅ **Aprobado:** QA lo aprobó y este documento se comprobó contra el código.
- **Por definir en X:** la especificación no lo fija; se completará con la entrega X.

| Entrega | Qué incluye | Responsable | Estado | Secciones que confirma |
|---|---|---|---|---|
| B-01 | Tabla `accion_log`, scripts y base local | `dba` | ✅ Aprobada (commit `b6fa031`) | 4, 8, 9 |
| E-01 | API de cálculo | `dev-back` | 🔲 Pendiente | 2, 3, 5, 6.1, 7, 8, 9 |
| E-02 | Registro de acciones e historial | `dev-back` | 🔲 Pendiente (depende de B-01) | 5, 6, 8 |
| E-03 | Calculadora (interfaz) | `dev-front` | 🔲 Pendiente | 2, 3, 6.4, 7, 9 |
| E-04 | Sesión, registro e historial en la interfaz | `dev-front` | 🔲 Pendiente | 6.2, 6.3 |

## 1. Propósito y alcance

Estado: 🔲 Especificado.

Calculadora científica web cuyo uso queda auditado: cada acción del usuario se registra en una
base de datos PostgreSQL. Es también el proyecto piloto del skill `equipo-proyecto`
(ID `PILOTO-CALC`).

Capacidades previstas:

- `calculo-cientifico`: evaluar expresiones matemáticas en el backend.
- `registro-acciones`: registrar cada acción y consultar el historial de la sesión.
- `interfaz-calculadora`: interfaz web, usable con ratón y teclado.

Fuera de alcance: autenticación de usuarios, despliegue a un ambiente real, gráficos de funciones
e internacionalización.

## 2. Arquitectura y componentes

Estado: 🔲 Especificado.

```mermaid
flowchart LR
    U[Usuario] --> F["Interfaz web<br/>React + Vite<br/>puerto 5173"]
    F -->|"/api (proxy de Vite)"| B["API<br/>Node.js 24 + Express<br/>puerto 3001"]
    B --> C["Módulo puro de cálculo<br/>mathjs restringido"]
    B -->|pg| D[("PostgreSQL 16 en Docker<br/>base calculadora<br/>puerto 55432")]
```

| Componente | Tecnología | Responsabilidad |
|---|---|---|
| Interfaz | React + Vite, JavaScript | Pantalla, teclado, memoria, modo angular, sesión y panel de historial |
| API | Node.js 24, JavaScript ESM, Express | Validar peticiones, calcular, registrar y entregar el historial |
| Módulo de cálculo | `mathjs` con ámbito restringido | Evaluar expresiones; separado de Express para probarlo sin servidor |
| Base de datos | PostgreSQL 16, contenedor `piloto-calc-pg` | Guardar las acciones en `accion_log` |

## 3. Estructura del repositorio

| Ruta | Contenido | Estado |
|---|---|---|
| `openspec/config.yaml` | Stack y guías de desarrollo | Existe |
| `openspec/changes/calculadora-cientifica/` | Especificación aprobada: propuesta, diseño, tareas y specs | Existe |
| `docs/documento-tecnico.md` | Este documento | Existe |
| `backend/` | API | 🔲 Por construir (E-01, E-02) |
| `frontend/` | Interfaz | 🔲 Por construir (E-03, E-04) |
| `docs/PILOTO-CALC/bd/B-01_02_ejecucion.sql` | Crea la tabla `accion_log` y su índice | ✅ B-01 |
| `docs/PILOTO-CALC/bd/B-01_03_rollback.sql` | Elimina la tabla `accion_log` | ✅ B-01 |
| `docs/PILOTO-CALC/bd/B-01_LEEME.md` | Cómo levantar la base local, conexión y evidencia de pruebas | ✅ B-01 |

Los archivos de `backend/` y `frontend/` están por definir en su entrega.

Los archivos de B-01 están en la rama `worktree-kind-murdock-c91428` (commit `b6fa031`). Llegarán a
la rama del proyecto, `PILOTO-CALC-proyecto`, con la integración final.

## 4. Modelo de datos

Estado: ✅ Aprobado por QA (B-01, commit `b6fa031`). La prueba integrada con la aplicación queda
para E-02, porque todavía no hay código que use la tabla.

Base `calculadora`, esquema `public`, con una sola tabla: `accion_log`. La crea
`docs/PILOTO-CALC/bd/B-01_02_ejecucion.sql`.

| Columna | Tipo | Obligatoria | Descripción |
|---|---|---|---|
| `id` | `bigint`, `GENERATED ALWAYS AS IDENTITY` | Sí | Clave primaria. La genera la base; no se envía en el `INSERT` |
| `sesion_id` | `uuid` | Sí | Sesión que hizo la acción |
| `tipo` | `text` | Sí | `CALCULO` o uno de los tipos de la sección 5.2 |
| `expresion` | `text` | No | Expresión calculada |
| `resultado` | `text` | No | Resultado; queda nulo si el cálculo falla |
| `error` | `text` | No | Código de error del cálculo; nulo si salió bien |
| `detalle` | `text` | No | Dato adicional de la acción |
| `modo_angular` | `text` | No | `DEG`, `RAD` o nulo |
| `creado_en` | `timestamptz` | Sí | Por defecto `now()` |

| Objeto | Nombre | Definición |
|---|---|---|
| Clave primaria | `pk_accion_log` | `id` |
| Restricción | `ck_accion_log_tipo` | `tipo` es uno de los 9 valores permitidos, en mayúsculas |
| Restricción | `ck_accion_log_modo_angular` | `modo_angular` es `DEG` o `RAD` |
| Índice | `ix_accion_log_sesion_creado` | `(sesion_id, creado_en DESC)` |

Los 9 valores de `tipo`: `CALCULO`, `LIMPIAR`, `BORRAR`, `CAMBIO_MODO`, `MEMORIA_GUARDAR`,
`MEMORIA_SUMAR`, `MEMORIA_RECUPERAR`, `MEMORIA_LIMPIAR` y `HISTORIAL_REUTILIZAR`.

Lo que debe saber quien programa contra la tabla:

- El driver `pg` de Node entrega el `id` como texto (`"12"`), porque es `bigint`.
- La tabla no limita el largo de los textos. El máximo de 200 caracteres de `expresion` y
  `detalle` lo debe validar la API (🔲 E-01 y E-02).
- Para el historial, el DBA recomienda `ORDER BY creado_en DESC, id DESC`: el `id` desempata si dos
  filas tienen la misma fecha, y la consulta usa el índice igual.

### Scripts

| Script | Qué hace | Se puede repetir |
|---|---|---|
| `B-01_02_ejecucion.sql` | Crea la tabla, sus restricciones, el índice y el comentario de la tabla, en una transacción | Sí. Si la tabla o el índice existen, no los toca |
| `B-01_03_rollback.sql` | `DROP TABLE IF EXISTS accion_log`, en una transacción. Elimina también el índice, las restricciones y la secuencia | Sí |

- No existe `B-01_01_backup.sql`: la ejecución solo crea objetos nuevos y no modifica ni borra datos.
- **El rollback borra todas las acciones registradas.** Para conservarlas, hay que respaldarlas
  antes con `pg_dump -t accion_log`.
- El rollback toma un bloqueo exclusivo sobre la tabla; conviene detener antes el backend.
- Si ya existiera una tabla `accion_log` distinta, la ejecución no la corrige. Hay que revisar el
  esquema con `\d accion_log`.
- Cada script tarda menos de un segundo, según el DBA.

Comandos y verificación: sección 9.

### Qué comprobó QA

Informe: `qa/B-01-vuelta-1.md` en la carpeta de equipo. Ambiente: PostgreSQL 16.16 en un contenedor
propio de QA, creado desde cero con los comandos del LEEME. Sin bloqueantes ni observaciones.

- Columnas, tipos, obligatoriedad, identidad, clave primaria, valor por defecto e índice.
- La base acepta los 9 tipos y rechaza un tipo inválido, nulo, vacío o en minúsculas.
- La base rechaza una sesión nula o que no es UUID, un modo angular distinto de `DEG` y `RAD`, y
  una fecha nula.
- La segunda ejecución no da error ni cambia el esquema o los datos.
- El rollback deja la base igual que al inicio (`pg_dump -s` idéntico), se puede repetir, y la
  ejecución posterior recrea el mismo esquema.

No verificado por QA: la medición del uso del índice con 20.011 filas, que es del DBA
(`B-01_LEEME.md`).

## 5. API

Estado: 🔲 Especificado. Se confirma con E-01 y E-02.

**Encabezado obligatorio en los tres endpoints:** `X-Sesion-Id`, con un UUID. Si falta o no es
válido, la API responde `400` con `SESION_INVALIDA` y no registra nada.

### 5.1 `POST /api/calcular`

Entrada:

```json
{ "expresion": "sin(90) + 2^3", "modoAngular": "DEG" }
```

| Campo | Regla |
|---|---|
| `expresion` | Obligatoria, no vacía, máximo 200 caracteres |
| `modoAngular` | `DEG` o `RAD`. Si no viene, se usa `DEG` |

Respuesta `200`:

```json
{ "resultado": "9", "registrado": true }
```

`resultado` es un texto, redondeado a un máximo de 12 dígitos significativos. `registrado` indica
si la acción quedó guardada en la base.

Elementos permitidos en la expresión:

- Números, decimales, signo negativo y paréntesis.
- Operadores `+`, `-`, `*`, `/`, `^` y factorial `!`.
- Constantes `pi` y `e`.
- Funciones `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `log` (base 10), `ln` (natural), `sqrt`,
  `abs` y `exp`.

Cualquier otro identificador se rechaza con `EXPRESION_INVALIDA`. El modo angular afecta los
argumentos de `sin`, `cos` y `tan`, y los resultados de `asin`, `acos` y `atan`.

Respuesta `422`, cuando la expresión no se puede evaluar:

```json
{
  "error": { "codigo": "DIVISION_POR_CERO", "mensaje": "<texto en español para el usuario>" },
  "registrado": true
}
```

### 5.2 `POST /api/acciones`

Registra las acciones que no son un cálculo.

```json
{ "tipo": "CAMBIO_MODO", "detalle": "RAD" }
```

| Campo | Regla |
|---|---|
| `tipo` | Obligatorio, uno de la tabla siguiente. `CALCULO` no se acepta aquí |
| `detalle` | Opcional, máximo 200 caracteres |
| `modoAngular` | Opcional, `DEG` o `RAD` |

| Tipo | Acción del usuario | Control en la interfaz |
|---|---|---|
| `LIMPIAR` | Borrar todo | `C` |
| `BORRAR` | Borrar el último carácter | `⌫` |
| `CAMBIO_MODO` | Cambiar entre DEG y RAD; el modo nuevo va en `detalle` | Control de modo angular |
| `MEMORIA_GUARDAR` | Guardar el resultado en memoria | `MS` |
| `MEMORIA_SUMAR` | Sumar el resultado a la memoria | `M+` |
| `MEMORIA_RECUPERAR` | Insertar la memoria en la expresión | `MR` |
| `MEMORIA_LIMPIAR` | Limpiar la memoria | `MC` |
| `HISTORIAL_REUTILIZAR` | Reutilizar una entrada del historial | Clic en un cálculo del panel |

Respuesta `201`: `{ "registrado": true }`.

### 5.3 `GET /api/historial?limite=N`

Devuelve solo las acciones de la sesión del encabezado, de la más reciente a la más antigua.
`limite` es 20 por defecto y 100 como máximo; un valor inválido responde `400`.

Respuesta `200` (valores de ejemplo):

```json
{
  "acciones": [
    {
      "id": 1,
      "tipo": "CALCULO",
      "expresion": "2+2",
      "resultado": "4",
      "error": null,
      "modoAngular": "DEG",
      "detalle": null,
      "creadoEn": "2026-12-25T12:00:00.000Z"
    }
  ]
}
```

El formato exacto de `id` y `creadoEn` está por definir en E-02.

### 5.4 Códigos de error

| HTTP | Código | Cuándo ocurre | Endpoints |
|---|---|---|---|
| `400` | `SESION_INVALIDA` | `X-Sesion-Id` falta o no es un UUID | Los tres |
| `400` | `PETICION_INVALIDA` | Datos de entrada que no cumplen las reglas | Los tres |
| `422` | `EXPRESION_INVALIDA` | Sintaxis incorrecta o identificador no permitido | `/api/calcular` |
| `422` | `DIVISION_POR_CERO` | División por cero | `/api/calcular` |
| `422` | `FUERA_DE_DOMINIO` | Raíz de negativo, logaritmo de cero o negativo, `asin` fuera de [-1, 1], factorial de negativo o no entero, entre otros | `/api/calcular` |
| `422` | `RESULTADO_FUERA_DE_RANGO` | Resultado infinito o no representable | `/api/calcular` |
| `503` | `REGISTRO_NO_DISPONIBLE` | La base de datos no está disponible | `/api/acciones`, `/api/historial` |

## 6. Flujos principales

Estado: 🔲 Especificado. Se confirma con E-01 a E-04.

### 6.1 Calcular y registrar

El cálculo se resuelve primero y el registro después. Una base caída no impide calcular.

```mermaid
sequenceDiagram
    participant I as Interfaz
    participant A as API
    participant C as Módulo de cálculo
    participant D as accion_log
    I->>A: POST /api/calcular con X-Sesion-Id
    alt Sesión o petición inválida
        A-->>I: 400, sin registrar
    else Petición válida
        A->>C: Evaluar expresión y modo angular
        C-->>A: Resultado o código de error
        A->>D: Insertar fila CALCULO
        alt Registro correcto
            D-->>A: Fila guardada
            A-->>I: 200 o 422 con registrado true
        else Base no disponible
            D--xA: Falla
            A-->>I: 200 o 422 con registrado false
        end
    end
```

Un cálculo con error `422` también se registra, con `resultado` nulo y el código en `error`.

### 6.2 Registrar otra acción

La acción ocurre en la interfaz aunque su registro falle.

```mermaid
sequenceDiagram
    actor U as Usuario
    participant I as Interfaz
    participant A as API
    participant D as accion_log
    U->>I: Pulsa C
    I->>I: Limpia la pantalla
    I->>A: POST /api/acciones, tipo LIMPIAR
    A->>D: Insertar fila
    alt Registro correcto
        A-->>I: 201 con registrado true
    else Base no disponible
        A-->>I: 503 REGISTRO_NO_DISPONIBLE
    end
```

### 6.3 Sesión e historial

1. Al cargar, la interfaz genera un UUID de sesión y lo conserva mientras la pestaña esté abierta.
2. Lo envía en `X-Sesion-Id` en cada petición.
3. Actualiza el panel de historial después de cada acción. El panel muestra el tipo, la expresión,
   el resultado o error, y la hora.
4. Al hacer clic en un cálculo, copia su expresión a la pantalla y registra
   `HISTORIAL_REUTILIZAR`.

### 6.4 Entrada, traducción y mensajes

La interfaz traduce los símbolos antes de llamar a la API:

| En pantalla | En la API |
|---|---|
| `×` | `*` |
| `÷` | `/` |
| `π` | `pi` |
| `√` | `sqrt(` |

Teclado físico: dígitos, `+ - * / ^`, paréntesis y punto. `Enter` equivale a `=`, `Backspace` a `⌫`
y `Escape` a `C`.

| Situación | Lo que muestra la interfaz |
|---|---|
| Error de cálculo | El `mensaje` de la API, sin borrar la expresión |
| La API no responde | «No se pudo conectar con el servidor. Intenta de nuevo.» |
| `registrado` es `false` | El resultado y el aviso «El cálculo no quedó registrado» |

## 7. Integraciones y dependencias externas

Estado: 🔲 Especificado. Las versiones exactas están por definir en cada entrega.

El sistema no se integra con servicios externos.

| Dependencia | Uso |
|---|---|
| Node.js 24 | Ejecutar el backend |
| Express | API HTTP |
| `pg` | Conexión con PostgreSQL |
| `mathjs` | Evaluar expresiones con ámbito restringido |
| React y Vite | Interfaz, servidor de desarrollo y proxy de `/api` |
| PostgreSQL 16 y Docker | Base de datos local |
| Vitest, Supertest y Testing Library | Pruebas automáticas |

## 8. Configuración y variables de entorno

Estado: ✅ los valores de la base local (B-01). 🔲 El uso de las variables por el backend se
confirma con E-01 y E-02.

| Variable del backend | Valor local |
|---|---|
| `PGHOST` | `127.0.0.1` |
| `PGPORT` | `55432` |
| `PGDATABASE` | `calculadora` |
| `PGUSER` | `calc` |
| `PGPASSWORD` | No se escribe aquí. Está en `docs/PILOTO-CALC/bd/B-01_LEEME.md` y deberá estar en `backend/.env.example` (🔲 E-01 o E-02) |

Puertos: base de datos `55432`, publicada solo en `127.0.0.1` (✅ B-01). Backend `3001` y frontend
`5173` (🔲). Si el puerto del backend y el destino del proxy se pueden configurar está por definir
en E-01 y E-03.

El archivo `.env` está excluido en `.gitignore`. No se guardan secretos en el repositorio; la
contraseña del LEEME sirve solo para la base local de prueba.

## 9. Cómo levantar, probar y desplegar

Estado: ✅ la base de datos (B-01). 🔲 Backend y frontend todavía no existen.

El orden previsto es base de datos, backend y frontend.

### 9.1 Base de datos local

Requiere Docker. Los comandos se ejecutan en PowerShell, desde la raíz del repo.

1. Crear el contenedor `piloto-calc-pg` con PostgreSQL 16. El comando `docker run` completo, con
   la contraseña local, está en `docs/PILOTO-CALC/bd/B-01_LEEME.md`, sección «Levantar la base
   local». Crea la base `calculadora` y el usuario `calc`, y publica el puerto `127.0.0.1:55432`.
2. Esperar a que la base responda `accepting connections`:

   ```powershell
   docker exec piloto-calc-pg pg_isready -h 127.0.0.1 -U calc -d calculadora
   ```

3. Copiar los scripts al contenedor y crear la tabla:

   ```powershell
   docker cp docs/PILOTO-CALC/bd/. piloto-calc-pg:/tmp/bd
   docker exec piloto-calc-pg psql -v ON_ERROR_STOP=1 -U calc -d calculadora -f /tmp/bd/B-01_02_ejecucion.sql
   ```

4. Verificar:

   ```powershell
   docker exec piloto-calc-pg psql -U calc -d calculadora -c "\d accion_log"
   ```

   Debe mostrar las 9 columnas, `pk_accion_log`, `ix_accion_log_sesion_creado`,
   `ck_accion_log_tipo` y `ck_accion_log_modo_angular`.

Rollback, solo si hace falta (borra todas las acciones registradas):

```powershell
docker exec piloto-calc-pg psql -v ON_ERROR_STOP=1 -U calc -d calculadora -f /tmp/bd/B-01_03_rollback.sql
```

Para una base aislada se usan los mismos comandos con otro nombre de contenedor y otro puerto de
host. QA usa `piloto-calc-pg-qa` en `55433`.

### 9.2 Backend y frontend

🔲 Los comandos están por definir en E-01 y E-03.

### 9.3 Probar

- Base de datos: no tiene pruebas automáticas. Se comprueba con la verificación del paso 4; la
  evidencia del ciclo completo está en `B-01_LEEME.md` y en el informe de QA.
- 🔲 `npm test` deberá pasar dentro de `backend/` y de `frontend/`.

### 9.4 Desplegar

No hay un ambiente real previsto; el piloto se ejecuta solo en local. El procedimiento quedará en
`docs/PILOTO-CALC/paso-a-produccion.md` al cierre. Fuera de Docker, los scripts se ejecutan con
`psql -v ON_ERROR_STOP=1 -U <usuario> -d <base> -f <script>`, primero `B-01_02_ejecucion.sql`.

## 10. Decisiones de diseño

Estado: ✅ las decisiones de base de datos (B-01). El resto está aprobado en `design.md`; 🔲 su
implementación está pendiente.

| Decisión | Motivo o efecto | Alternativa descartada |
|---|---|---|
| Evaluar con `mathjs` y un ámbito restringido | Impide ejecutar código arbitrario enviado en la expresión | `eval` |
| Módulo de cálculo puro, separado de Express | Se puede probar sin servidor | No documentada |
| Calcular primero y registrar después | La calculadora sigue funcionando con la base caída; la respuesta lo avisa con `registrado: false` | No documentada |
| Contrato de la API fijado en las specs | Backend y frontend avanzan en paralelo; el frontend puede simular la API en sus pruebas | No documentada |
| El DBA entrega primero el esquema | El backend necesita la tabla para registrar | No documentada |
| Conexión por variables de entorno | Mantiene los secretos fuera del código | No documentada |
| ✅ `id` como `bigint` de identidad (B-01) | Decisión del DBA; el driver `pg` lo entrega como texto | No documentada |
| ✅ El máximo de 200 caracteres no está en la tabla (B-01) | La especificación lo pide en la API y no en la tabla | Restricción de largo en la tabla |
| ✅ Sin script de backup (B-01) | La ejecución solo crea objetos nuevos | `B-01_01_backup.sql` |
| ✅ Rollback sin `CASCADE` (B-01) | Si otro objeto depende de la tabla, el rollback debe fallar en vez de borrarlo | `DROP TABLE ... CASCADE` |
| ✅ Scripts que se pueden repetir (B-01) | Usan `IF NOT EXISTS` e `IF EXISTS`; una segunda ejecución no da error ni cambia nada | No documentada |

**Consecuencia para la auditoría:** con la base caída, las acciones no quedan registradas. La
especificación no pide reintentos ni una cola para guardarlas después.

### Puntos que la especificación no define

El coordinador fijó un criterio para cada uno (C1 a C4, en `estado.md` de la carpeta de equipo).
Se pasarán a las secciones 5 y 6, como criterio del coordinador, cuando QA apruebe la entrega
que los implementa:

1. El cuerpo exacto de las respuestas `400` y `503`: solo se especifica el código. La estructura
   `error.codigo` y `error.mensaje` está definida para `422`.
2. Qué error se devuelve si la sesión y la petición son inválidas a la vez.
3. Qué lleva `detalle` en `HISTORIAL_REUTILIZAR` y en las acciones de memoria.
4. Qué hacen `MS` y `M+` cuando todavía no hay un resultado.

## 11. Historial de cambios

| Fecha | ID | Resumen |
|---|---|---|
| 25-dic-2026 | PILOTO-CALC | Base del documento a partir de la especificación aprobada. Sin código construido ni entregas aprobadas por QA. |
| 25-dic-2026 | PILOTO-CALC, B-01 | Tabla `accion_log` aprobada por QA (commit `b6fa031`): modelo de datos real, scripts de ejecución y rollback, base local y valores de conexión. |
