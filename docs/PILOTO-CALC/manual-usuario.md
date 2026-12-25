# Manual de usuario: calculadora científica

> **BORRADOR al 25-dic-2026. No entregar todavía.** Falta la aprobación de la parte del sistema
> que hace los cálculos, así que los textos exactos de los errores de cálculo pueden cambiar. Las
> imágenes son provisionales (tomadas durante las pruebas) y se reemplazarán por las definitivas.
> Este aviso se quita al cerrar el manual.

Esta calculadora funciona en el navegador. Hace operaciones básicas y científicas, y guarda un
registro de cada acción que realizas.

## Conoce la pantalla

![Calculadora recién abierta, con el historial vacío](img/01-inicio.jpg)

| Zona | Dónde está | Para qué sirve |
|---|---|---|
| Pantalla | Arriba, a la izquierda | Muestra lo que escribes, el resultado y los mensajes |
| `DEG` y `RAD` | Bajo la pantalla, a la izquierda | Eligen si los ángulos van en grados o en radianes |
| `MC`, `MR`, `M+`, `MS` | Bajo la pantalla, a la derecha | Memoria |
| Funciones científicas | Teclas blancas | `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `log`, `ln`, `exp`, `√`, `abs`, `!`, `^`, `π`, `e` |
| Números y operadores | Teclas verdes | Dígitos, punto, `+`, `-`, `×`, `÷`, paréntesis, `C`, `⌫` y `=` |
| Historial | A la derecha | Lista de lo que has hecho |

## Cómo hacer un cálculo

1. Pulsa las teclas de la operación. Por ejemplo: `2`, `+`, `3`.
2. Pulsa `=`.
3. El resultado aparece en grande bajo la operación, y el cálculo se agrega al historial.

Para seguir calculando:

- Si pulsas un operador (`+`, `-`, `×`, `÷`, `^`, `!`), la operación continúa desde el resultado.
- Si pulsas un número o una función, empieza una operación nueva.

Una operación puede tener hasta 200 caracteres.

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

| Tecla | Qué calcula |
|---|---|
| `sin`, `cos`, `tan` | Seno, coseno y tangente de un ángulo |
| `asin`, `acos`, `atan` | El ángulo a partir de su seno, coseno o tangente |
| `log` | Logaritmo en base 10 |
| `ln` | Logaritmo natural |
| `exp` | El número *e* elevado al valor que escribas |
| `√` | Raíz cuadrada |
| `abs` | Valor absoluto (el número sin signo) |
| `!` | Factorial. Va después del número: `5!` |
| `^` | Potencia: `2^10` |
| `π`, `e` | Los números pi y *e* |

**Escribe siempre el `×`.** Para multiplicar por `π`, por `e` o por un paréntesis, usa `2×π` y no
`2π`.

## Cómo cambiar entre grados y radianes

El modo activo se ve arriba a la izquierda de la pantalla. Al abrir la calculadora es `DEG` (grados).

1. Pulsa `RAD` para trabajar en radianes, o `DEG` para volver a grados.
2. Revisa el indicador de la pantalla antes de calcular.

El modo afecta a `sin`, `cos`, `tan`, `asin`, `acos` y `atan`. Por ejemplo, `sin(90)` da `1` en
grados, y `sin(π÷2)` da `1` en radianes.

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
Cada entrada indica la hora.

![Historial con dos cálculos; el más reciente está arriba](img/02-historial.jpg)

**Para volver a usar un cálculo:**

1. Haz clic en el cálculo dentro del historial.
2. La operación reemplaza lo que hay en la pantalla.
3. Edítala si quieres y pulsa `=`.

![Pantalla después de hacer clic en el cálculo 1+1 del historial](img/03-reutilizar.jpg)

Hasta que pulses `=`, la pantalla sigue mostrando el resultado del cálculo anterior.

**Atención con los ángulos:** al reutilizar un cálculo no se cambia el modo. Cada cálculo del
historial indica con qué modo se hizo (`DEG` o `RAD`). Si era en radianes y ahora estás en grados,
pulsa `RAD` antes de calcular; si no, el resultado será distinto.

El historial es el de tu pestaña. Se mantiene si recargas la página, y empieza vacío si abres la
calculadora en una pestaña nueva.

## Mensajes que puedes ver

### Errores de cálculo

Aparecen en rojo, en la pantalla. Tu operación no se borra: corrígela y pulsa `=` de nuevo.

![Mensaje de error en la pantalla al dividir por cero](img/04-error-de-calculo.jpg)

| Qué pasó | Ejemplo | Cómo se ve en el historial | Qué hacer |
|---|---|---|---|
| La operación está mal escrita | `2+×3` | Expresión no válida | Revisa los operadores y los paréntesis |
| Dividiste por cero | `5÷0` | División por cero | Cambia el divisor |
| El valor no sirve para esa función | `√(-4)`, `log(0)` | Valor fuera de dominio | Usa un valor permitido para la función |
| El resultado es demasiado grande para mostrarlo | Por confirmar | Resultado fuera de rango | Usa valores más pequeños |

*(Pendiente: el texto exacto de cada mensaje en la pantalla se agregará cuando esté aprobado.)*

### Avisos

| Mensaje | Qué significa | Qué hacer |
|---|---|---|
| «No se pudo conectar con el servidor. Intenta de nuevo.» | La calculadora no pudo hacer el cálculo. Tu operación sigue en pantalla | Espera un momento y pulsa `=` otra vez. Si se repite, avisa a soporte |
| «El cálculo no quedó registrado» | El resultado es correcto, pero no se guardó en el registro | Puedes seguir trabajando. Si necesitas que quede registrado, repite el cálculo más tarde y avisa a soporte |
| «El historial no está disponible en este momento.» | No se pudo consultar el historial. La calculadora sigue funcionando | Sigue trabajando; el historial se actualiza solo cuando vuelve |
| «Aquí aparecerán tus cálculos.» | Todavía no has hecho nada en esta pestaña | Nada |

![Aviso «El cálculo no quedó registrado» junto al resultado](img/05-sin-registro.jpg)

![Mensaje «No se pudo conectar con el servidor. Intenta de nuevo.»](img/06-sin-conexion.jpg)

## Qué queda registrado

La calculadora guarda cada cálculo (con su resultado o error) y cada acción: limpiar, borrar,
cambiar de modo, usar la memoria y reutilizar un cálculo del historial. No guarda tu nombre ni
datos personales.
