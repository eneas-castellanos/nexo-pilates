# ECC en Nexo Pilates

Subconjunto de [Everything Claude Code](https://github.com/affaan-m/everything-claude-code) (Affaan Mustafa, licencia MIT, ver `.claude/ECC-LICENSE`) instalado por proyecto en `.claude/`. Sin hooks ni servidores MCP: solo agentes, skills y comandos que se usan cuando se piden.

## Comandos (escribir en Claude Code)
| Comando | Para qué en Nexo Pilates |
|---|---|
| `/plan <función>` | Plan antes de construir (reservas, clases, alumnas, pagos); espera tu OK. |
| `/code-review` | Revisa los cambios sin commit antes de pasar a `main`. |
| `/security-scan` | Audita `.claude/`, permisos y secretos con AgentShield (`npx ecc-agentshield`, descarga un paquete npm). |
| `/react-test <componente>` | TDD con React Testing Library (instalar Vitest primero). |
| `/test-coverage` | Mide cobertura y propone pruebas faltantes. |
| `/react-build` · `/build-fix` | Arregla errores de `npm run build`. |

## Agentes (pedirlos por nombre: «usa el agente architect para…»)
- `planner`, `architect`: llevar las funciones de la v1 a la v2 y diseñar cómo web y app móvil comparten Supabase.
- `database-reviewer`: el esquema de 23 tablas de la Fase 3, índices y políticas RLS.
- `security-reviewer`: Auth de Supabase, RLS, datos personales de alumnas.
- `code-reviewer`, `react-reviewer`: revisión general y de React.
- `e2e-runner`: pruebas Playwright de los flujos (registro, reservar clase, cancelar).
- `tdd-guide`: prueba primero en la lógica de reservas y cupos.
- `react-build-resolver`: errores de compilación de Vite/React.

## Skills (se cargan solas cuando el tema aplica)
`react-patterns`, `react-testing`, `vite-patterns`, `e2e-testing`, `tdd-workflow`, `verification-loop`, `security-review`, `postgres-patterns`, `database-migrations` y `react-native-patterns` (para la app móvil con React Native/Expo, reusando la lógica de la web).

## Orden sugerido
1. Activar RLS en todas las tablas de Supabase (`database-reviewer` + `security-reviewer`).
2. `/plan` de la Fase 3 y migraciones con `database-migrations`.
3. Pasar las funciones de la v1 con `/plan` y TDD; pruebas e2e de los flujos clave.
4. App móvil con `react-native-patterns`.

Para actualizar: volver a copiar desde una versión revisada de ECC; no combinar con la instalación como plugin (`/plugin install ecc@ecc`).
