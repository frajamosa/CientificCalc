# interfaz-calculadora Specification

## Purpose
Ofrecer al usuario final una calculadora científica web, usable con ratón y teclado, que calcula a través de la API y muestra el historial de su sesión.
## Requirements
### Requirement: Teclado y pantalla de la calculadora
La interfaz SHALL mostrar una pantalla con la expresión en curso y el último resultado, y botones para: dígitos 0-9, punto decimal, `+`, `-`, `×`, `÷`, `^`, paréntesis, `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `log`, `ln`, `√`, `abs`, `exp`, `!`, `π`, `e`, `=`, `C` (limpiar todo) y `⌫` (borrar último). Al pulsar `=` SHALL enviar la expresión a la API y mostrar el resultado.

#### Scenario: Cálculo con botones
- **WHEN** el usuario pulsa `2`, `+`, `3`, `=`
- **THEN** la pantalla muestra el resultado `5`

#### Scenario: Función científica
- **WHEN** el usuario pulsa `√`, `1`, `6`, `)`, `=`
- **THEN** la pantalla muestra el resultado `4`

### Requirement: Uso con teclado
La interfaz SHALL aceptar por teclado dígitos, operadores `+ - * / ^`, paréntesis y punto; `Enter` equivale a `=`, `Backspace` a `⌫` y `Escape` a `C`.

#### Scenario: Cálculo con teclado
- **WHEN** el usuario escribe `7*6` y presiona `Enter`
- **THEN** la pantalla muestra el resultado `42`

### Requirement: Modo angular visible
La interfaz SHALL mostrar el modo angular actual (`DEG` por defecto) y permitir cambiarlo con un control; el modo elegido SHALL enviarse en cada cálculo.

#### Scenario: Cambio a radianes
- **WHEN** el usuario cambia a `RAD` y calcula `sin(π÷2)`
- **THEN** el indicador muestra `RAD` y el resultado es `1`

### Requirement: Memoria
La interfaz SHALL ofrecer `MS` (guardar el resultado actual en memoria), `M+` (sumar el resultado actual a la memoria), `MR` (insertar el valor de memoria en la expresión) y `MC` (limpiar memoria), y SHALL indicar visualmente cuando hay un valor en memoria.

#### Scenario: Guardar y recuperar
- **WHEN** el usuario calcula `5×5`, pulsa `MS`, pulsa `C`, pulsa `MR`, `+`, `1`, `=`
- **THEN** el resultado es `26`

### Requirement: Mensajes de error entendibles
Cuando la API responde un error de cálculo, la interfaz SHALL mostrar el `mensaje` recibido en la pantalla, sin borrar la expresión, para que el usuario pueda corregirla. Si la API no responde, SHALL mostrar «No se pudo conectar con el servidor. Intenta de nuevo.». Si la respuesta trae `registrado` en `false`, SHALL mostrar el resultado junto con el aviso «El cálculo no quedó registrado».

#### Scenario: División por cero
- **WHEN** el usuario calcula `5÷0`
- **THEN** la pantalla muestra el mensaje de error de división por cero y la expresión `5÷0` sigue disponible para editar

#### Scenario: Servidor caído
- **WHEN** el backend no está disponible y el usuario pulsa `=`
- **THEN** se muestra «No se pudo conectar con el servidor. Intenta de nuevo.»

### Requirement: Registro de las acciones de la interfaz
La interfaz SHALL generar un UUID de sesión al cargar (y conservarlo mientras la pestaña esté abierta) y enviarlo en `X-Sesion-Id`. SHALL informar a `POST /api/acciones` cada acción que no sea un cálculo: `C`, `⌫`, cambio de modo, `MS`, `M+`, `MR`, `MC` y la reutilización de una entrada del historial. Un fallo al registrar una acción MUST NOT impedir que la acción ocurra en la interfaz.

#### Scenario: Limpiar queda registrado
- **WHEN** el usuario pulsa `C`
- **THEN** la pantalla se limpia y se envía una acción `LIMPIAR` a la API

### Requirement: Panel de historial
La interfaz SHALL mostrar un panel con el historial de la sesión (tipo de acción, expresión y resultado o error, y hora), actualizado después de cada acción. Al hacer clic en un cálculo del historial, su expresión SHALL copiarse a la pantalla para reutilizarla.

#### Scenario: Historial actualizado
- **WHEN** el usuario calcula `1+1` y luego `2×3`
- **THEN** el panel muestra ambos cálculos, con `2×3` primero

#### Scenario: Reutilizar una entrada
- **WHEN** el usuario hace clic en el cálculo `1+1` del historial
- **THEN** la pantalla muestra la expresión `1+1` lista para editar o calcular

