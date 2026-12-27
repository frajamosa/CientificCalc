# Calculadora científica (PILOTO-CALC)

Calculadora científica web que registra cada acción del usuario en una base de datos PostgreSQL.
Es un piloto local: no tiene despliegue a un ambiente real ni autenticación.

| Carpeta | Contenido |
|---|---|
| `backend/` | API (Node.js y Express) |
| `frontend/` | Interfaz (React y Vite) |
| `docs/PILOTO-CALC/bd/` | Scripts de la base de datos |
| `docs/` | Documentación |

## Documentación

- [Documento técnico](docs/documento-tecnico.md): arquitectura, API, modelo de datos y decisiones.
- [Paso a producción](docs/PILOTO-CALC/paso-a-produccion.md): pasos completos, verificación y rollback.
- [Manual de usuario](docs/PILOTO-CALC/manual-usuario.md), también en
  [Word](docs/PILOTO-CALC/manual-usuario.docx).

## Requisitos

- Docker.
- Node.js 24.15 o superior, de la rama 24.
- Puertos libres: `55432`, `3001` y `5173`.

## Levantar en local

Los comandos son de PowerShell. El detalle de cada paso está en el
[paso a producción](docs/PILOTO-CALC/paso-a-produccion.md).

**1. Base de datos.** Crea el contenedor con el comando `docker run` de
[docs/PILOTO-CALC/bd/B-01_LEEME.md](docs/PILOTO-CALC/bd/B-01_LEEME.md) y luego crea la tabla,
desde la raíz del repositorio:

```powershell
docker cp docs/PILOTO-CALC/bd/. piloto-calc-pg:/tmp/bd
```

```powershell
docker exec piloto-calc-pg psql -v ON_ERROR_STOP=1 -U calc -d calculadora -f /tmp/bd/B-01_02_ejecucion.sql
```

**2. Backend.** En una terminal, dentro de `backend/`:

```powershell
Copy-Item .env.example .env
```

```powershell
npm ci
```

```powershell
npm start
```

**3. Frontend.** En otra terminal, dentro de `frontend/`:

```powershell
npm ci
```

```powershell
npm run build
```

```powershell
npm run preview
```

**4. Abrir** `http://localhost:5173`. Debe abrirse con `localhost`: con otra dirección por HTTP,
la interfaz no funciona.

Para desarrollar la interfaz se usa `npm run dev` en lugar de `build` y `preview`.

## Pruebas

| Dónde | Comando | Qué necesita |
|---|---|---|
| `backend/` | `npm test` | Nada más (285 pruebas) |
| `backend/` | `npm run test:integracion` | La base levantada y la tabla creada (8 pruebas). Escribe en la base configurada: úsala solo con la base local |
| `frontend/` | `npm test` | Nada más (67 pruebas) |

## Licencia

Código libre bajo la [licencia MIT](LICENSE).
