# Documento técnico: calculadora científica

> **Estado al 25-dic-2026: están aprobadas por QA la base de datos (B-01) y toda la interfaz
> (E-03 y E-04).** El backend no está aprobado: E-01 y E-02 siguen en QA y aquí no se documenta
> su código. Lo marcado 🔲 viene de la especificación aprobada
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
| E-01 | API de cálculo | `dev-back` | 🔲 En QA (tercera vuelta) | 2, 3, 5, 6.1, 7, 8, 9 |
| E-02 | Registro de acciones e historial | `dev-back` | 🔲 En QA | 5, 6, 8 |
| E-03 | Calculadora (interfaz) | `dev-front` | ✅ Aprobada (commit `fb583dd`). QA repitió sus 7 escenarios al aprobar E-04 | 2, 3, 6.4, 7, 8, 9 |
| E-04 | Sesión, registro e historial en la interfaz | `dev-front` | ✅ Aprobada (commit `34af9a9`) | 3, 6.3, 6.4 |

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
| Interfaz | React 19 + Vite 8, JavaScript | ✅ E-03: pantalla, teclado, teclado físico, memoria y modo angular. ✅ E-04: sesión, registro de acciones y panel de historial |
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
| `frontend/` | Interfaz | ✅ E-03 y E-04 (detalle abajo) |
| `docs/PILOTO-CALC/bd/B-01_02_ejecucion.sql` | Crea la tabla `accion_log` y su índice | ✅ B-01 |
| `docs/PILOTO-CALC/bd/B-01_03_rollback.sql` | Elimina la tabla `accion_log` | ✅ B-01 |
| `docs/PILOTO-CALC/bd/B-01_LEEME.md` | Cómo levantar la base local, conexión y evidencia de pruebas | ✅ B-01 |

Los archivos de `backend/` están por definir cuando QA apruebe E-01.

Archivos de `frontend/` (E-03 y E-04):

| Ruta | Contenido |
|---|---|
| `frontend/package.json` | Dependencias y comandos `dev`, `build`, `preview` y `test` |
| `frontend/vite.config.js` | Puerto, proxy de `/api` y configuración de Vitest |
| `frontend/.env.example` | Variables `PUERTO_FRONTEND` y `URL_BACKEND` |
| `frontend/index.html` | Página base, con el contenedor `#raiz` |
| `frontend/src/principal.jsx` | Punto de entrada: carga la fuente, los estilos y `App` |
| `frontend/src/App.jsx` | Componente `App`: une `Pantalla`, `Teclado`, `Historial` y los tres hooks |
| `frontend/src/componentes/Pantalla.jsx` | Indicadores de modo y memoria, expresión, resultado, error y aviso |
| `frontend/src/componentes/Teclado.jsx` | Botones, agrupados en modo angular, memoria, funciones científicas y números y operadores |
| `frontend/src/componentes/Historial.jsx` | Panel de historial (E-04) |
| `frontend/src/useCalculadora.js` | Hook `useCalculadora`: estado, llamada a la API y cola de teclas en espera |
| `frontend/src/useHistorial.js` | Hook `useHistorial`: envío ordenado de acciones y consulta del historial (E-04) |
| `frontend/src/useTecladoFisico.js` | Hook `useTecladoFisico`: convierte teclas en acciones |
| `frontend/src/logica/estado.js` | Funciones puras `aplicar(estado, accion)` y `registroDe(antes, accion, despues)`, y `ESTADO_INICIAL` |
| `frontend/src/logica/expresion.js` | Traducción hacia y desde la API, borrado, inserción de resultados y suma de memoria |
| `frontend/src/logica/api.js` | Las tres llamadas a la API: `calcular`, `registrarAccion` y `consultarHistorial` |
| `frontend/src/logica/sesion.js` | `obtenerSesionId()`: UUID de sesión en `sessionStorage` (E-04) |
| `frontend/src/estilos.css` | Estilos |
| `frontend/pruebas/` | 67 pruebas con Vitest y Testing Library; `apiSimulada.js` reemplaza `fetch` |

Los archivos de B-01 están en la rama `worktree-kind-murdock-c91428` (commit `b6fa031`) y los de E-03
y E-04 en `worktree-xenodochial-northcutt-b0e883` (commit `34af9a9`). Llegarán a la rama del proyecto,
`PILOTO-CALC-proyecto`, con la integración final.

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

Estado: 🔲 Especificado. Se confirma con E-01 y E-02, que siguen en QA; esta sección describe
solo la especificación.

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

Estado: ✅ 6.3 y 6.4 (E-03 y E-04). 🔲 6.1 y 6.2 describen el lado de la API según la
especificación y se confirman con E-01 y E-02.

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

### 6.3 Sesión, registro de acciones e historial en la interfaz

Estado: ✅ Aprobado por QA (E-04, commit `34af9a9`), probado con el backend `25e5b64` y la tabla
de B-01. Ese backend todavía no está aprobado; aquí se documenta solo el lado de la interfaz.

#### Sesión

- `obtenerSesionId()` (`logica/sesion.js`) genera un UUID con `crypto.randomUUID()` y lo guarda en
  `sessionStorage`, con la clave `calculadora.sesionId`.
- Se conserva al recargar la página, con su historial. Una pestaña nueva tiene otra sesión. Al
  duplicar una pestaña, el navegador copia la sesión.
- `logica/api.js` lo envía en `X-Sesion-Id` en las tres llamadas.
- **`crypto.randomUUID()` solo existe en `localhost` o con HTTPS.** Si la interfaz se abre por
  `http://` con otra dirección, ninguna llamada funcionaría. No afecta al piloto local. QA lo
  dedujo del código; no está probado.

#### Qué se registra

Cada cambio de estado pasa por `registroDe(antes, accion, despues)` (`logica/estado.js`). Si
devuelve un registro, se envía a `POST /api/acciones` con `tipo`, `detalle` y `modoAngular` (el
modo vigente después de la acción).

| Tipo | Cuándo | `detalle` |
|---|---|---|
| `LIMPIAR` | `C` o `Escape`, siempre | No lleva |
| `BORRAR` | `⌫` o `Backspace`, siempre | No lleva |
| `CAMBIO_MODO` | Al elegir el modo que no está activo | El modo nuevo: `DEG` o `RAD` |
| `MEMORIA_GUARDAR` | `MS` con un resultado | El valor que queda en memoria |
| `MEMORIA_SUMAR` | `M+` con un resultado | El valor que queda en memoria, no el sumando |
| `MEMORIA_RECUPERAR` | `MR` con memoria | El valor recuperado |
| `MEMORIA_LIMPIAR` | `MC` con memoria | No lleva |
| `HISTORIAL_REUTILIZAR` | Clic en un cálculo del panel | La expresión reutilizada, en el formato de la API |

- El contenido de `detalle` sigue el criterio C3 del coordinador.
- **Lo que no tiene efecto no se registra** (criterio C4 del coordinador): `MS` y `M+` sin un
  resultado, `MR` y `MC` sin memoria, elegir el modo ya activo y un `M+` que desbordaría la
  memoria.
- Un cálculo no se envía a `/api/acciones`: lo registra la API al atender `/api/calcular`.
- `registrarAccion` nunca lanza un error: si el registro falla, la acción ya ocurrió en pantalla
  y el usuario no ve ningún mensaje.

#### Orden de los envíos

`useHistorial` conserva el orden en que ocurrieron las acciones:

```mermaid
sequenceDiagram
    actor U as Usuario
    participant I as Interfaz
    participant A as API
    U->>I: Pulsa C
    I->>I: Limpia la pantalla
    I->>A: POST /api/acciones (LIMPIAR)
    U->>I: Escribe 2+3 y pulsa =
    I->>I: Espera el registro pendiente, 500 ms como máximo
    A-->>I: Respuesta del registro
    I->>A: POST /api/calcular
    A-->>I: Resultado
    I->>A: GET /api/historial?limite=100
    A-->>I: Acciones de la sesión
    I->>I: Actualiza el panel
```

- Las acciones se envían de a una, en fila.
- Antes de calcular, la interfaz espera los registros pendientes hasta 500 ms
  (`ESPERA_MAXIMA_REGISTROS_MS`). Si un registro tarda más, el cálculo sale igual y el orden en la
  base podría invertirse.
- Las teclas pulsadas antes de `C` durante un cálculo en curso también se aplican y se
  registran; solo se descartan los cálculos pendientes.

#### Panel de historial

- `consultarHistorial` pide `GET /api/historial?limite=100`, el máximo. Se consulta al cargar la
  página, después de cada cálculo y cuando termina la fila de registros.
- Si llegan dos respuestas, una atrasada no reemplaza a una más nueva.
- Cada entrada muestra el tipo, la hora (formato de 24 horas, `es-CL`) y, según el tipo, la
  expresión con su resultado o error, o el `detalle`. Los cálculos muestran además el modo angular.
- Las expresiones se muestran con `×`, `÷`, `π` y `√` (`aExpresionVisible`).
- El historial trae solo el código de error. El panel lo muestra con un texto propio:

  | Código | Texto en el panel |
  |---|---|
  | `EXPRESION_INVALIDA` | Expresión no válida |
  | `DIVISION_POR_CERO` | División por cero |
  | `FUERA_DE_DOMINIO` | Valor fuera de dominio |
  | `RESULTADO_FUERA_DE_RANGO` | Resultado fuera de rango |

- **Reutilizar:** solo los cálculos son botones, también los que terminaron en error. Al hacer
  clic, la expresión reemplaza lo que hay en pantalla y queda lista para editar o calcular. No
  cambia el modo angular.
- Sin acciones, el panel dice «Aquí aparecerán tus cálculos.».
- Si el historial no se puede consultar, dice «El historial no está disponible en este
  momento.». La calculadora sigue funcionando y el panel se actualiza solo cuando vuelve.

### 6.4 Calculadora en la interfaz

Estado: ✅ Aprobado por QA (E-03, commit `fb583dd`, con ajustes de E-04 en `34af9a9`). QA repitió
los 7 escenarios de E-03 con el backend `25e5b64` al aprobar E-04. La sesión, el registro y el
historial están en la sección 6.3.

#### Cómo está armada

```mermaid
flowchart LR
    T["Teclado.jsx<br/>(clics)"] --> E["ejecutar(accion)<br/>useCalculadora.js"]
    K["useTecladoFisico.js<br/>(teclas)"] --> E
    E --> A["aplicar(estado, accion)<br/>logica/estado.js"]
    E -->|"CALCULAR"| C["calcular()<br/>logica/api.js"]
    C -->|"POST /api/calcular"| API[API]
    A --> P["Pantalla.jsx"]
    A --> R["registroDe()<br/>logica/estado.js"]
    R -->|"POST /api/acciones"| API
```

Los botones y las teclas no cambian el estado directamente: producen una acción y la entregan a
`ejecutar`. La función `aplicar` es pura, así que el comportamiento se prueba sin navegador.

| Acción | Origen | Efecto en `aplicar` |
|---|---|---|
| `INSERTAR` (con `texto`) | Dígitos, punto, operadores, paréntesis, funciones, `π`, `e` | Agrega el texto a la expresión |
| `CALCULAR` | `=` o `Enter` | La atiende `useCalculadora`: llama a la API. Con la expresión vacía no hace nada |
| `LIMPIAR` | `C` o `Escape` | Borra expresión, resultado, error y aviso. Conserva la memoria y el modo angular |
| `BORRAR` | `⌫` o `Backspace` | Quita el último elemento de la expresión |
| `CAMBIO_MODO` (con `modo`) | Botones `DEG` y `RAD` | Cambia el modo angular |
| `MEMORIA_GUARDAR` | `MS` | Guarda el resultado actual en memoria |
| `MEMORIA_SUMAR` | `M+` | Suma el resultado actual a la memoria (desde 0 si estaba vacía). Si la suma se desborda, la memoria no cambia |
| `MEMORIA_RECUPERAR` | `MR` | Inserta el valor de memoria en la expresión |
| `MEMORIA_LIMPIAR` | `MC` | Vacía la memoria |
| `HISTORIAL_REUTILIZAR` (con `expresion`) | Clic en un cálculo del historial | Reemplaza la expresión en pantalla |
| `CALCULO_INICIADO`, `CALCULO_TERMINADO` | Internas de `useCalculadora` | Marcan la espera y guardan el resultado, el error y el aviso |

Los nombres de las acciones coinciden con los tipos de la sección 5.2. Cuáles se envían a la API
y con qué `detalle` está en la sección 6.3.

El estado (`ESTADO_INICIAL`) tiene: `expresion`, `resultado`, `error`, `aviso`, `calculada`,
`calculando`, `modoAngular` (`DEG` al inicio) y `memoria`. La memoria y el modo viven solo en el
navegador y se pierden al recargar la página.

#### Reglas de edición

- **Después de un resultado:** un operador (`+`, `-`, `×`, `÷`, `^`, `!`) continúa desde el
  resultado; cualquier otra tecla empieza una expresión nueva.
- **Valores insertados** (resultado anterior o memoria): los negativos y la notación científica
  van entre paréntesis para no alterar la precedencia: `(-5)`, `(1.5×10^21)`. Lo hace
  `comoOperando`.
- **`⌫` borra el último elemento insertado** (criterio C7 del coordinador): sobre `sin(` borra la
  función completa, porque un resto como `si` no se puede completar. Lo hace `borrarUltimo`.
- **Memoria sin efecto** (criterio C4 del coordinador): `MS` y `M+` sin un resultado, y `MR` y `MC`
  sin memoria, no hacen nada. Los botones se ven atenuados (`aria-disabled`), pero no se
  bloquean: si hay un cálculo en curso, la acción espera el resultado.
- **`M+`** suma en el navegador con 12 dígitos significativos, igual que la API (`sumar`).
- **Indicador de memoria:** una `M` en la pantalla cuando hay un valor guardado.
- **Resultado anterior:** al editar la expresión después de un cálculo, el resultado sigue visible
  pero atenuado, para indicar que ya no corresponde a lo que hay en pantalla.
- **Espacio fijo para mensajes:** la pantalla reserva el alto de un error y un aviso juntos, así
  los botones no se mueven cuando aparecen.

C4 y C7 son criterios del coordinador para puntos que la especificación no define; no son texto
de la especificación.

#### Traducción para la API

`aExpresionApi` traduce lo que se ve antes de enviarlo:

| En pantalla | En la API |
|---|---|
| `×` | `*` |
| `÷` | `/` |
| `π` | `pi` |
| `√(` | `sqrt(` |

Además separa con un espacio los símbolos contiguos: `2e+3` se envía como `2 e+3`. Sin el
espacio, la API lo lee como notación científica (2000) y no como «2 por e, más 3». El coordinador
lo confirmó como criterio C9: la API no cambia y la interfaz lo resuelve así. QA comprobó que
`2` `e` `+` `3` da `8.43656365692`.

`aExpresionVisible` hace la traducción inversa para mostrar el historial.

#### Llamada a la API y espera

- `POST /api/calcular` con `{ expresion, modoAngular }` y el encabezado `X-Sesion-Id`.
- Espera máxima de 10 segundos (`ESPERA_MAXIMA_MS` en `logica/api.js`).
- Las teclas pulsadas mientras se espera se guardan y se aplican en orden al llegar la respuesta.
- `C` cancela el cálculo en curso y los cálculos en espera; las demás teclas en espera se
  aplican antes de limpiar. Si entre ellas hay una acción de memoria, `C` espera el resultado.

| Situación | Lo que muestra la interfaz |
|---|---|
| Respuesta correcta | El resultado |
| Error de cálculo de la API | El `mensaje` recibido, sin borrar la expresión |
| La API no responde, tarda más de 10 segundos, o responde algo que no es el JSON esperado (por ejemplo un 500) | «No se pudo conectar con el servidor. Intenta de nuevo.», sin borrar la expresión |
| `registrado` es `false` | El resultado y el aviso «El cálculo no quedó registrado» |

QA comprobó el aviso de `registrado` y las respuestas 500, vacías o sin JSON con respuestas
simuladas, no con el backend real.

#### Teclado físico

| Tecla | Efecto |
|---|---|
| Dígitos, `+ - ^ ( ) .` | Se insertan |
| `*` y `/` | Se insertan como `×` y `÷` |
| `Enter` | `=`. Mantenerla presionada no repite el cálculo |
| `Backspace` | `⌫` |
| `Escape` | `C` |
| Letras, coma y otras | Se ignoran |

- Las combinaciones con `Ctrl`, `Alt` o la tecla de sistema se ignoran, excepto `AltGr`.
- `Enter` con el foco en un botón calcula una vez y no vuelve a pulsar ese botón.
- En teclados en español `^` es una tecla muerta. `useTecladoFisico` la detecta en `keydown` y
  toma el carácter en `keypress`. **No verificado con un teclado físico:** solo lo cubre una
  prueba automática.

#### Limitaciones conocidas

Observaciones de QA que no bloquearon la aprobación (`qa/E-03-vuelta-1.md` y `qa/E-04-vuelta-1.md`):

1. **Reutilizar un cálculo no cambia el modo angular.** `sin(π÷2)` hecho en `RAD` da `1`;
   reutilizado en `DEG` da `0.027412133592`. La especificación solo pide copiar la expresión, y el
   panel muestra el modo de cada cálculo.
2. **En celular (375×812) la fila `0 . = +` queda fuera de la primera vista.** Es el costo de
   reservar espacio fijo para los mensajes.
3. `π(2)` se rechaza y `2(π)` se acepta. Viene de la multiplicación implícita del backend, que no
   está aprobado todavía.
4. `crypto.randomUUID()` exige `localhost` o HTTPS (ver 6.3). No verificado.
5. `^` como tecla muerta no está verificado con un teclado físico en español.

## 7. Integraciones y dependencias externas

Estado: ✅ las dependencias del frontend (E-03; E-04 no agregó ninguna). 🔲 Las del backend están por confirmar.

El sistema no se integra con servicios externos.

| Dependencia | Uso |
|---|---|
| Node.js 24 | Ejecutar el backend |
| Express | API HTTP |
| `pg` | Conexión con PostgreSQL |
| `mathjs` | Evaluar expresiones con ámbito restringido |
| PostgreSQL 16 y Docker | Base de datos local (✅ B-01) |
| Supertest | Pruebas del backend |

Frontend, según `frontend/package.json` (✅ E-03):

| Dependencia | Versión declarada | Uso |
|---|---|---|
| `react`, `react-dom` | `^19.3.1` | Interfaz |
| `@fontsource/poppins` | `^5.3.1` | Fuente Poppins, incluida en la aplicación (no se descarga de internet) |
| `vite` | `^8.4.6` | Servidor de desarrollo, compilación y proxy de `/api` |
| `@vitejs/plugin-react` | `^6.4.0` | Soporte de React en Vite |
| `vitest` | `^5.1.2` | Pruebas |
| `@testing-library/react`, `dom`, `jest-dom`, `user-event` | `^16.3.3`, `^10.4.2`, `^8.0.0`, `^14.6.15` | Pruebas de componentes |
| `jsdom` | `^31.3.0` | Navegador simulado para las pruebas |

## 8. Configuración y variables de entorno

Estado: ✅ los valores de la base local (B-01) y las variables del frontend (E-03). 🔲 El uso de
las variables por el backend se confirma con E-01 y E-02.

| Variable del backend | Valor local |
|---|---|
| `PGHOST` | `127.0.0.1` |
| `PGPORT` | `55432` |
| `PGDATABASE` | `calculadora` |
| `PGUSER` | `calc` |
| `PGPASSWORD` | No se escribe aquí. Está en `docs/PILOTO-CALC/bd/B-01_LEEME.md` y deberá estar en `backend/.env.example` (🔲 E-01 o E-02) |

Variables del frontend (✅ E-03). Las lee `frontend/vite.config.js`, desde `frontend/.env` o desde
el entorno del proceso; el ejemplo está en `frontend/.env.example`:

| Variable | Valor por defecto | Uso |
|---|---|---|
| `PUERTO_FRONTEND` | `5173` | Puerto donde Vite sirve la interfaz. Si está ocupado, Vite no arranca (`strictPort`) |
| `URL_BACKEND` | `http://localhost:3001` | Backend al que se reenvían las llamadas a `/api` |

Valen tanto para `npm run dev` como para `npm run preview`.

Puertos: base de datos `55432`, publicada solo en `127.0.0.1` (✅ B-01). Frontend `5173` (✅ E-03).
Backend `3001` (🔲 E-01).

El archivo `.env` está excluido en `.gitignore`. No se guardan secretos en el repositorio; la
contraseña del LEEME sirve solo para la base local de prueba.

## 9. Cómo levantar, probar y desplegar

Estado: ✅ la base de datos (B-01) y el frontend (E-03). 🔲 El backend no está aprobado.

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

### 9.2 Backend

🔲 Los comandos están por definir cuando QA apruebe E-01.

### 9.3 Frontend

Los comandos se ejecutan dentro de `frontend/`. Salen de `frontend/package.json`.

| Comando | Qué hace |
|---|---|
| `npm install` | Instala las dependencias |
| `npm run dev` | Levanta la interfaz en `http://localhost:5173`, con proxy de `/api` al backend |
| `npm run build` | Compila la interfaz en `frontend/dist/` |
| `npm run preview` | Sirve la compilación, con el mismo puerto y proxy |
| `npm test` | Ejecuta las pruebas |

Para usar otro puerto u otro backend, se copia `frontend/.env.example` como `frontend/.env` y se
cambian `PUERTO_FRONTEND` y `URL_BACKEND`.

Sin un backend levantado la interfaz carga, pero cada cálculo muestra el mensaje de conexión y
el panel dice que el historial no está disponible.

La interfaz debe abrirse en `localhost` (o con HTTPS): la sesión usa `crypto.randomUUID()`.

### 9.4 Probar

- Base de datos: no tiene pruebas automáticas. Se comprueba con la verificación del paso 4 de 9.1; la
  evidencia del ciclo completo está en `B-01_LEEME.md` y en el informe de QA.
- Frontend: `npm test` dentro de `frontend/`. Son 67 pruebas en `frontend/pruebas/`, que simulan la
  API con `apiSimulada.js` y no necesitan backend. QA las ejecutó: 67 de 67, y `vite build` terminó
  bien.
- 🔲 `npm test` deberá pasar dentro de `backend/`.

### 9.5 Desplegar

No hay un ambiente real previsto; el piloto se ejecuta solo en local. El procedimiento quedará en
`docs/PILOTO-CALC/paso-a-produccion.md` al cierre. Fuera de Docker, los scripts se ejecutan con
`psql -v ON_ERROR_STOP=1 -U <usuario> -d <base> -f <script>`, primero `B-01_02_ejecucion.sql`.

## 10. Decisiones de diseño

Estado: ✅ las decisiones de base de datos (B-01) y de la interfaz (E-03 y E-04). El resto está aprobado en `design.md`; 🔲 su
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
| ✅ Estado de la interfaz en una función pura, `aplicar` (E-03) | El comportamiento se prueba sin navegador; botones y teclas comparten el mismo camino | No documentada |
| ✅ `⌫` borra una función completa (E-03, criterio C7) | Un resto como `si` no se puede completar | Borrar carácter por carácter |
| ✅ `C` conserva la memoria y el modo angular (E-03) | Decisión de `dev-front`; la especificación no lo define | No documentada |
| ✅ Un operador continúa desde el resultado; otra tecla empieza de nuevo (E-03) | Decisión de `dev-front`; la especificación no lo define | No documentada |
| ✅ Negativos y notación científica entre paréntesis al insertarlos (E-03) | No alteran la precedencia de la expresión | No documentada |
| ✅ Espacio entre símbolos contiguos al enviar (E-03) | `2e+3` sin espacio se leería como 2000 | No documentada |
| ✅ Teclas en cola mientras responde la API (E-03) | No se pierde ninguna tecla; `C` cancela | Bloquear el teclado durante la espera |
| ✅ Botones de memoria atenuados pero no bloqueados (E-03, criterio C4) | Con un cálculo en curso, la acción puede esperar el resultado | Deshabilitar los botones |
| ✅ Sesión en `sessionStorage` (E-04) | Se conserva al recargar y cada pestaña nueva tiene la suya, como pide la especificación | No documentada |
| ✅ Acciones enviadas de a una, y el cálculo espera hasta 500 ms (E-04) | Conserva el orden de auditoría sin retrasar los cálculos de forma notoria | Envíos en paralelo |
| ✅ No se registra lo que no tiene efecto (E-04, criterio C4) | El registro refleja lo que realmente ocurrió | No documentada |
| ✅ `detalle` de memoria con el valor que queda guardado (E-04, criterio C3) | Permite reconstruir la memoria desde el registro | Registrar el sumando |
| ✅ El historial pide el máximo, `limite=100` (E-04) | Decisión de `dev-front` | No documentada |
| ✅ Espacio fijo para los mensajes (E-04) | Los botones no se mueven al aparecer un error y un aviso; a cambio, en celular la última fila queda fuera de la primera vista | Alto variable (E-03) |
| ✅ `M+` no cambia la memoria si la suma se desborda (E-04) | `Infinity` no se podría usar después | No documentada |
| ✅ Scripts que se pueden repetir (B-01) | Usan `IF NOT EXISTS` e `IF EXISTS`; una segunda ejecución no da error ni cambia nada | No documentada |

**Consecuencia para la auditoría:** con la base caída, las acciones no quedan registradas. La
especificación no pide reintentos ni una cola para guardarlas después.

### Puntos que la especificación no define

El coordinador fijó criterios para estos puntos y otros que surgieron después (C1 a C7, en
`estado.md` de la carpeta de equipo). Se pasan a las secciones 5 y 6, como criterio del
coordinador, cuando QA aprueba la entrega que los implementa. Ya integrados: C3, C4, C7 y C9
en las secciones 6.3 y 6.4 (E-03 y E-04). Pendientes: C1, C2, C5, C6 y C8 (E-01 y E-02).

Los cuatro puntos detectados al escribir la base:

1. El cuerpo exacto de las respuestas `400` y `503`: solo se especifica el código. La estructura
   `error.codigo` y `error.mensaje` está definida para `422`.
2. Qué error se devuelve si la sesión y la petición son inválidas a la vez.
3. Qué lleva `detalle` en `HISTORIAL_REUTILIZAR` y en las acciones de memoria.
4. Qué hacen `MS` y `M+` cuando todavía no hay un resultado.

## 11. Historial de cambios

| Fecha | ID | Resumen |
|---|---|---|
| 25-dic-2026 | PILOTO-CALC | Base del documento a partir de la especificación aprobada. Sin código construido ni entregas aprobadas por QA. |
| 25-dic-2026 | PILOTO-CALC, E-04 | Sesión, registro de acciones e historial de la interfaz aprobados por QA (commit `34af9a9`): nueva sección 6.3, criterios C3, C4 y C9, y limitaciones actualizadas (se quitan las dos que E-04 corrigió). El backend sigue sin documentar. |
| 25-dic-2026 | PILOTO-CALC, E-03 | Calculadora de la interfaz aprobada por QA (commit `fb583dd`): estructura de `frontend/`, acciones y estado, reglas de edición, traducción para la API, teclado físico, variables, comandos y limitaciones conocidas. El backend (E-01) no se documenta: está rechazado. |
| 25-dic-2026 | PILOTO-CALC, B-01 | Tabla `accion_log` aprobada por QA (commit `b6fa031`): modelo de datos real, scripts de ejecución y rollback, base local y valores de conexión. |
