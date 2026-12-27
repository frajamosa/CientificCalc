# registro-acciones Specification

## Purpose
Dejar registrada en base de datos cada acción que el usuario realiza en la calculadora, para auditoría, y permitir consultar el historial de la sesión.
## Requirements
### Requirement: Identificación de sesión
Toda petición a `/api/calcular`, `/api/acciones` y `/api/historial` SHALL incluir el encabezado `X-Sesion-Id` con un UUID. Si falta o no es un UUID válido, el sistema SHALL responder `400` con código `SESION_INVALIDA` y no registrar nada.

#### Scenario: Sin encabezado de sesión
- **WHEN** se llama a `POST /api/calcular` sin `X-Sesion-Id`
- **THEN** la respuesta es `400` con código `SESION_INVALIDA`

### Requirement: Registro de cada cálculo
El sistema SHALL insertar una fila en `accion_log` por cada llamada válida a `POST /api/calcular`, con tipo `CALCULO`, la sesión, la expresión, el modo angular y el resultado; si el cálculo falla con `422`, la fila SHALL llevar tipo `CALCULO`, el resultado vacío y el código de error.

#### Scenario: Cálculo exitoso registrado
- **WHEN** se calcula `2+2` con una sesión válida
- **THEN** existe una fila nueva con tipo `CALCULO`, expresión `2+2`, resultado `4`, error nulo y la sesión enviada

#### Scenario: Cálculo con error registrado
- **WHEN** se calcula `5/0`
- **THEN** existe una fila nueva con tipo `CALCULO`, expresión `5/0`, resultado nulo y error `DIVISION_POR_CERO`

### Requirement: Registro de las demás acciones
El sistema SHALL exponer `POST /api/acciones` que recibe `{ "tipo": string, "detalle"?: string, "modoAngular"?: "DEG" | "RAD" }` y registra una fila. Los tipos permitidos SHALL ser: `LIMPIAR` (borrar todo), `BORRAR` (borrar último carácter), `CAMBIO_MODO` (cambio DEG/RAD, con el modo nuevo en `detalle`), `MEMORIA_GUARDAR`, `MEMORIA_SUMAR`, `MEMORIA_RECUPERAR`, `MEMORIA_LIMPIAR` y `HISTORIAL_REUTILIZAR` (el usuario reutilizó una entrada del historial). Responde `201` con `{ "registrado": true }`. Un tipo no permitido (incluido `CALCULO`) SHALL responder `400` con código `PETICION_INVALIDA`. `detalle` admite como máximo 200 caracteres.

#### Scenario: Acción de limpiar
- **WHEN** se envía `{ "tipo": "LIMPIAR" }`
- **THEN** la respuesta es `201` y existe una fila nueva con tipo `LIMPIAR`

#### Scenario: Tipo no permitido
- **WHEN** se envía `{ "tipo": "OTRA_COSA" }`
- **THEN** la respuesta es `400` con código `PETICION_INVALIDA` y no se inserta ninguna fila

### Requirement: El cálculo no depende del registro
Si la base de datos no está disponible, `POST /api/calcular` SHALL devolver igualmente el resultado (o el error de cálculo) con `"registrado": false`, y `POST /api/acciones` SHALL responder `503` con código `REGISTRO_NO_DISPONIBLE`. El servidor MUST NOT caerse.

#### Scenario: Base de datos caída durante un cálculo
- **WHEN** la base de datos está detenida y se calcula `2+2`
- **THEN** la respuesta es `200` con `resultado` `4` y `registrado` `false`

#### Scenario: Base de datos caída al registrar una acción
- **WHEN** la base de datos está detenida y se envía `{ "tipo": "LIMPIAR" }`
- **THEN** la respuesta es `503` con código `REGISTRO_NO_DISPONIBLE`

### Requirement: Consulta del historial
El sistema SHALL exponer `GET /api/historial?limite=N` que devuelve las acciones de la sesión del encabezado, de la más reciente a la más antigua, como `{ "acciones": [{ "id", "tipo", "expresion", "resultado", "error", "modoAngular", "detalle", "creadoEn" }] }`. `limite` por defecto es 20 y máximo 100; un valor inválido responde `400` con `PETICION_INVALIDA`. SHALL devolver solo acciones de esa sesión. Con la base no disponible responde `503` con `REGISTRO_NO_DISPONIBLE`.

#### Scenario: Historial de la sesión
- **WHEN** una sesión hizo tres cálculos y otra sesión hizo dos, y la primera consulta su historial
- **THEN** recibe exactamente sus tres acciones, la más reciente primero

#### Scenario: Límite fuera de rango
- **WHEN** se consulta con `limite=500`
- **THEN** la respuesta es `400` con código `PETICION_INVALIDA`

### Requirement: Estructura de la tabla de registro
La tabla `accion_log` SHALL tener: `id` (identidad, clave primaria), `sesion_id` (UUID, obligatorio), `tipo` (texto restringido a los tipos permitidos más `CALCULO`, obligatorio), `expresion`, `resultado`, `error`, `detalle` (textos opcionales), `modo_angular` (`DEG`/`RAD`, opcional) y `creado_en` (fecha y hora con zona, obligatorio, por defecto el momento de inserción). SHALL existir un índice por `sesion_id` y `creado_en` descendente. El cambio SHALL entregarse con script de ejecución y script de rollback probados.

#### Scenario: Restricción de tipo
- **WHEN** se intenta insertar directamente una fila con tipo `INVALIDO`
- **THEN** la base de datos rechaza la inserción

#### Scenario: Rollback
- **WHEN** se ejecuta el script de rollback después del de ejecución
- **THEN** la tabla `accion_log` y su índice ya no existen y la base queda como antes

