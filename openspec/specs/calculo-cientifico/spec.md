# calculo-cientifico Specification

## Purpose
Evaluar en el backend expresiones matemáticas científicas enviadas por la interfaz y devolver el resultado o un error comprensible.
## Requirements
### Requirement: Evaluación de expresiones
El sistema SHALL exponer `POST /api/calcular` que recibe `{ "expresion": string, "modoAngular": "DEG" | "RAD" }` y responde `200` con `{ "resultado": string, "registrado": boolean }`. SHALL soportar: suma, resta, multiplicación, división, potencia (`^`), paréntesis, signo negativo, decimales, las constantes `pi` y `e`, y las funciones `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `log` (base 10), `ln` (natural), `sqrt`, `abs`, `exp` y factorial (`!`). El resultado SHALL redondearse a un máximo de 12 dígitos significativos.

#### Scenario: Operación aritmética con precedencia
- **WHEN** se envía la expresión `2 + 3 * 4`
- **THEN** la respuesta es `200` con `resultado` igual a `14`

#### Scenario: Funciones y constantes
- **WHEN** se envía `sqrt(16) + log(1000) + ln(e)`
- **THEN** la respuesta es `200` con `resultado` igual a `8`

#### Scenario: Factorial y potencia
- **WHEN** se envía `5! + 2^10`
- **THEN** la respuesta es `200` con `resultado` igual a `1144`

#### Scenario: Sin errores de coma flotante visibles
- **WHEN** se envía `0.1 + 0.2`
- **THEN** el `resultado` es `0.3`

### Requirement: Modo angular
El sistema SHALL interpretar los argumentos de `sin`, `cos` y `tan` y los resultados de `asin`, `acos` y `atan` en grados cuando `modoAngular` es `DEG` y en radianes cuando es `RAD`. Si `modoAngular` no viene, SHALL usar `DEG`.

#### Scenario: Seno en grados
- **WHEN** se envía `sin(90)` con `modoAngular` `DEG`
- **THEN** el `resultado` es `1`

#### Scenario: Seno en radianes
- **WHEN** se envía `sin(pi/2)` con `modoAngular` `RAD`
- **THEN** el `resultado` es `1`

#### Scenario: Arcoseno en grados
- **WHEN** se envía `asin(1)` con `modoAngular` `DEG`
- **THEN** el `resultado` es `90`

### Requirement: Errores de cálculo
El sistema SHALL responder `422` con `{ "error": { "codigo": string, "mensaje": string }, "registrado": boolean }` cuando la expresión no se puede evaluar. Los códigos SHALL ser: `EXPRESION_INVALIDA` (sintaxis incorrecta o función desconocida), `DIVISION_POR_CERO`, `FUERA_DE_DOMINIO` (por ejemplo raíz de negativo, logaritmo de cero o negativo, `asin` fuera de [-1, 1], factorial de negativo o no entero) y `RESULTADO_FUERA_DE_RANGO` (resultado infinito o no representable). El `mensaje` SHALL estar en español y ser entendible por un usuario no técnico. Una petición sin `expresion`, con `expresion` vacía, de más de 200 caracteres o con `modoAngular` distinto de `DEG`/`RAD` SHALL responder `400` con código `PETICION_INVALIDA`.

#### Scenario: División por cero
- **WHEN** se envía `5 / 0`
- **THEN** la respuesta es `422` con código `DIVISION_POR_CERO`

#### Scenario: Fuera de dominio
- **WHEN** se envía `sqrt(-4)` o `log(0)`
- **THEN** la respuesta es `422` con código `FUERA_DE_DOMINIO`

#### Scenario: Sintaxis incorrecta
- **WHEN** se envía `2 + * 3` o `foo(2)`
- **THEN** la respuesta es `422` con código `EXPRESION_INVALIDA`

#### Scenario: Petición inválida
- **WHEN** se envía una petición sin `expresion` o con `modoAngular` `GRAD`
- **THEN** la respuesta es `400` con código `PETICION_INVALIDA`

### Requirement: Evaluación segura
El sistema MUST NOT ejecutar código arbitrario: la expresión SHALL aceptar solo números, operadores, paréntesis, las constantes y las funciones listadas. Cualquier otro identificador SHALL rechazarse con `EXPRESION_INVALIDA`.

#### Scenario: Intento de inyección
- **WHEN** se envía `process.exit()` o `import("fs")`
- **THEN** la respuesta es `422` con código `EXPRESION_INVALIDA` y el servidor sigue respondiendo

