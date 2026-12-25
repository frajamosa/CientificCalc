# Manual de usuario: calculadora científica

Esta calculadora funciona en el navegador. Hace operaciones básicas y científicas, y guarda un
registro de cada acción que realizas.

## Conoce la pantalla

![Calculadora recién abierta, con el historial vacío](img/01-inicio.png)

| Zona | Dónde está | Para qué sirve |
|---|---|---|
| Pantalla | Arriba, a la izquierda | Muestra lo que escribes, el resultado y los mensajes |
| `DEG` y `RAD` | Bajo la pantalla, a la izquierda | Eligen si los ángulos van en grados o en radianes |
| `MC`, `MR`, `M+`, `MS` | Bajo la pantalla, a la derecha | Memoria |
| Funciones científicas | Teclas blancas | `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `log`, `ln`, `exp`, `√`, `abs`, `!`, `^`, `π`, `e` |
| Números y operadores | Teclas verdes | Dígitos, punto, `+`, `-`, `×`, `÷`, paréntesis, `C`, `⌫` y `=` |
| Historial | A la derecha | Lista de lo que has hecho |

En un celular, el historial queda debajo de la calculadora y puede que tengas que deslizar hacia
abajo para ver la última fila de teclas (`0`, `.`, `=`, `+`).

## Cómo hacer un cálculo

1. Pulsa las teclas de la operación. Por ejemplo: `2`, `+`, `3`.
2. Pulsa `=`.
3. El resultado aparece en grande bajo la operación, y el cálculo se agrega al historial.

![Resultado de 2+3 en la pantalla y el cálculo en el historial](img/02-calculo.png)

Para seguir calculando:

- Si pulsas un operador (`+`, `-`, `×`, `÷`, `^`, `!`), la operación continúa desde el resultado.
- Si pulsas un número o una función, empieza una operación nueva.

Una operación puede tener hasta 200 caracteres. Los resultados se muestran con 12 dígitos como
máximo.

## Cómo corregir lo que escribiste

| Tecla | Qué hace |
|---|---|
| `⌫` | Borra lo último que ingresaste. Si lo último fue una función, como `sin(`, la borra completa |
| `C` | Borra toda la operación, el resultado y los mensajes. No borra la memoria ni cambia el modo de ángulos |

## Cómo usar las funciones científicas

Las funciones abren un paréntesis por ti. Escribe el número y ciérralo con `)`.

Ejemplo, raíz cuadrada de 16:

1. Pulsa `√`. En pantalla aparece `√(`.
2. Pulsa `1`, `6` y `)`.
3. Pulsa `=`. El resultado es `4`.

![Raíz cuadrada de 16, con resultado 4](img/03-funcion.png)

| Tecla | Qué calcula |
|---|---|
| `sin`, `cos`, `tan` | Seno, coseno y tangente de un ángulo |
| `asin`, `acos`, `atan` | El ángulo a partir de su seno, coseno o tangente |
| `log` | Logaritmo en base 10 |
| `ln` | Logaritmo natural |
| `exp` | El número *e* elevado al valor que escribas |
| `√` | Raíz cuadrada |
| `abs` | Valor absoluto (el número sin signo) |
| `!` | Factorial. Va después del número: `5!`. Funciona con enteros desde 0 hasta 170 |
| `^` | Potencia: `2^10` |
| `π`, `e` | Los números pi y *e* |

**Escribe siempre el signo de multiplicar.** Para multiplicar por `π`, por `e` o por un paréntesis, usa `2×π` y no
`2π`. Sin el `×`, la calculadora puede ordenar la operación de otra forma y dar un resultado que
no esperas, o rechazarla.

## Cómo cambiar entre grados y radianes

El modo activo se ve arriba a la izquierda de la pantalla. Al abrir la calculadora es `DEG` (grados).

1. Pulsa `RAD` para trabajar en radianes, o `DEG` para volver a grados.
2. Revisa el indicador de la pantalla antes de calcular.

El modo afecta a `sin`, `cos`, `tan`, `asin`, `acos` y `atan`. Por ejemplo, `sin(90)` da `1` en
grados, y `sin(π÷2)` da `1` en radianes.

![Modo RAD activo y el cálculo sin(π÷2) con resultado 1](img/04-radianes.png)

## Cómo usar la memoria

La memoria guarda un número para usarlo después. Cuando hay un número guardado, aparece una `M`
en la pantalla, junto al modo de ángulos.

| Tecla | Qué hace |
|---|---|
| `MS` | Guarda el resultado actual en la memoria |
| `M+` | Suma el resultado actual a lo que hay en la memoria |
| `MR` | Escribe el número de la memoria en la operación |
| `MC` | Borra la memoria |

Ejemplo:

1. Calcula `5×5`. El resultado es `25`.
2. Pulsa `MS`. Aparece la `M`.
3. Pulsa `C` para limpiar la pantalla.
4. Pulsa `MR`, `+`, `1` y `=`. El resultado es `26`.

![Indicador M en la pantalla y el resultado 26 después de usar la memoria](img/05-memoria.png)

Las teclas de memoria se ven más claras cuando no tienen nada que hacer: `MS` y `M+` necesitan un
resultado, y `MR` y `MC` necesitan un número guardado.

La memoria se pierde si recargas o cierras la página.

## Cómo usar el teclado del computador

| Tecla | Equivale a |
|---|---|
| Números, `+`, `-`, `^`, `(`, `)`, `.` | La misma tecla de la calculadora |
| `*` | `×` |
| `/` | `÷` |
| `Enter` | `=` |
| `Retroceso` | `⌫` |
| `Esc` | `C` |

Las funciones (`sin`, `√`, etc.), `π` y `e` se ingresan con el ratón. Las letras y la coma no
hacen nada: para los decimales usa el punto.

## Cómo usar el historial

El historial muestra, de lo más reciente a lo más antiguo, todo lo que has hecho: los cálculos
con su resultado o error, y también acciones como limpiar, cambiar de modo o usar la memoria.
Cada entrada indica la hora. Muestra hasta las 100 acciones más recientes.

![Historial con varios cálculos y acciones; lo más reciente está arriba](img/07-historial.png)

**Para volver a usar un cálculo:**

1. Haz clic en el cálculo dentro del historial. Los cálculos son las entradas con borde.
2. La operación reemplaza lo que hay en la pantalla.
3. Edítala si quieres y pulsa `=`.

![Pantalla después de hacer clic en el cálculo 1+1 del historial](img/08-reutilizar.png)

Hasta que pulses `=`, la pantalla sigue mostrando, en un tono más claro, el resultado del cálculo
anterior.

**Atención con los ángulos:** al reutilizar un cálculo no se cambia el modo. Cada cálculo del
historial indica con qué modo se hizo (`DEG` o `RAD`). Si era en radianes y ahora estás en grados,
pulsa `RAD` antes de calcular; si no, el resultado será distinto.

El historial es el de tu pestaña. Se mantiene si recargas la página, y empieza vacío si abres la
calculadora en una pestaña nueva.

## Mensajes que puedes ver

### Errores de cálculo

Aparecen en rojo, en la pantalla. Tu operación no se borra: corrígela y pulsa `=` de nuevo.

![Mensaje «No se puede dividir por cero.» en la pantalla](img/06-error.png)

| Mensaje en la pantalla | Ejemplo | Qué hacer |
|---|---|---|
| «La expresión no es válida. Revisa los números, operadores y paréntesis.» | `2+×3`, o un paréntesis sin cerrar | Revisa que no falten números ni paréntesis |
| «No se puede dividir por cero.» | `5÷0` | Cambia el divisor |
| «No existe la raíz cuadrada de un número negativo.» | `√(-4)` | Usa un número desde cero |
| «El logaritmo solo existe para números mayores que cero.» | `log(0)` | Usa un número mayor que cero |
| «El arcoseno solo existe para valores entre -1 y 1.» (o «El arcocoseno…») | `asin(2)` | Usa un valor entre -1 y 1 |
| «El factorial solo existe para números enteros desde cero.» | `(-3)!`, `2.5!` | Usa un entero desde cero |
| «La tangente no existe para ese ángulo.» | `tan(90)` en grados | Usa otro ángulo |
| «No se puede elevar un número negativo a un exponente con decimales.» | `(-8)^0.5` | Usa un exponente entero o una base positiva |
| «El resultado es demasiado grande o demasiado pequeño para mostrarlo.» | `10^400`, `171!` | Usa valores más moderados |

En el historial, estos cálculos aparecen con un texto corto en rojo: «Expresión no válida»,
«División por cero», «Valor fuera de dominio» o «Resultado fuera de rango».

Si la operación tiene más de 200 caracteres, verás «La expresión admite como máximo 200
caracteres.». Acórtala o divídela en partes. Este caso no aparece en el historial.

### Avisos

| Mensaje | Qué significa | Qué hacer |
|---|---|---|
| «No se pudo conectar con el servidor. Intenta de nuevo.» | La calculadora no pudo hacer el cálculo. Tu operación sigue en pantalla | Espera un momento y pulsa `=` otra vez. Si se repite, avisa a quien administra la calculadora |
| «El cálculo no quedó registrado» | El resultado es correcto, pero no se guardó en el registro | Puedes seguir trabajando. Si necesitas que quede registrado, repite el cálculo más tarde y avisa a quien administra la calculadora |
| «El historial no está disponible en este momento.» | No se pudo consultar el historial. La calculadora sigue funcionando | Sigue trabajando; el historial se actualiza solo cuando vuelve |
| «Aquí aparecerán tus cálculos.» | Todavía no has hecho nada en esta pestaña | Nada |

![Aviso «El cálculo no quedó registrado» junto al resultado, y aviso del historial](img/09-sin-registro.png)

![Mensaje «No se pudo conectar con el servidor. Intenta de nuevo.»](img/10-sin-conexion.png)

## Límites de precisión

La calculadora trabaja con unos 15 dígitos internos y muestra 12. En casos extremos el resultado
puede no ser exacto:

- **Tangente muy cerca de 90 grados**, o de ángulos enormes: los últimos dígitos pueden variar.
  Por ejemplo, `tan(89.9999999)`.
- **Restas entre números casi iguales con muchos decimales:** el resultado puede ser `0`. Por
  ejemplo, `9.200000000000001-9.2` da `0`.

En el uso habitual no lo notarás.

## Qué queda registrado

La calculadora guarda cada cálculo (con su resultado o error) y cada acción: limpiar, borrar,
cambiar de modo, usar la memoria y reutilizar un cálculo del historial. No guarda tu nombre ni
datos personales.
