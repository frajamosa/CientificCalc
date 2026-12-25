## 1. Base de datos

- [x] 1.1 [dba] B-01: tabla `accion_log` con restricciones e índice; scripts de ejecución y rollback probados en Docker; LEEME con cómo levantar la base local

## 2. Backend

- [x] 2.1 [back] E-01: API de cálculo (`POST /api/calcular`): evaluación, modo angular, errores y evaluación segura, con pruebas
- [x] 2.2 [back] E-02: registro de acciones e historial (`X-Sesion-Id`, registro de cálculos, `POST /api/acciones`, `GET /api/historial`, tolerancia a base caída), con pruebas

## 3. Frontend

- [x] 3.1 [front] E-03: calculadora (teclado, pantalla, uso con teclado físico, modo angular, memoria, mensajes de error), con pruebas
- [x] 3.2 [front] E-04: sesión, registro de acciones de la interfaz y panel de historial, con pruebas

## 4. Cierre

- [x] 4.1 [qa] Validación integrada final de frontend + backend + base
- [ ] 4.2 [docs] Documento técnico, paso a producción y manual de usuario (Markdown y Word con pantallazos)
