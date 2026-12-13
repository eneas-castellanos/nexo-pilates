# 01 · Auditoría de preparación operativa

Agente auditado: **Claude Code operando la Fase 3 de Nexo Pilates** (Lectura B), según `docs/gobernanza/00-blueprint.md` v1 del 2026-09-20.
Método: `Code/Blueprint a SO`, Prompt 01. Auditor: sesión de Claude Code en el rol de auditor, 2026-09-20. Solicitante: Eneas.

> **Corrección del 30-nov-2026** · El esquema pasó de 23 a 24 tablas al agregarse `clientes_zonas` (mapa del cuerpo, decidido antes de correr la Etapa 2 para que su política RLS se pruebe junto con las demás). Se actualizó el conteo donde aparecía; el criterio es el mismo, solo cambia el número. Todo lo demás queda como se escribió el 2026-09-20.
>
> **Corrección del 13-dic-2026** · El esquema pasó de 24 a 30 tablas al agregarse `perfiles_modulos`, `modulos`, `negocios`, `cupon_negocios`, `compras_producto` y `politicas` —el acceso por módulos, la bandera de beta, la separación entre el estudio, la cafetería y los eventos especiales, las ofertas que cruzan de un negocio a otro, el control de costos de productos y el reglamento que se arma con las reglas del estudio, todo pedido por Eneas—, junto con las columnas `perfiles.es_super` y `perfiles.preferencias`. Entró **antes** de la primera corrida de la Etapa 2, que es lo que lo hace gratis: después habría sido una migración. Se actualizó el conteo donde era criterio de éxito; el criterio es el mismo, solo cambia el número.
>
> **Corrección del 4-dic-2026** · La variable de la llave publicable se renombró de `VITE_SUPABASE_ANON_KEY` a `VITE_SUPABASE_LLAVE_PUBLICA`, antes de escribirla en Netlify: las llaves `anon` y `service_role` quedan retiradas a principios de 2027 y el nombre ya no decía lo que guarda. Se actualizó el nombre donde aparecía; lo que la variable hace es lo mismo.

Regla aplicada: no se rediseña el agente ni se proponen herramientas nuevas. Lo que el blueprint no dice, aquí se declara como faltante; no se completa con inferencias. Cada hallazgo cita la sección del blueprint (§) o el archivo del repo que lo sustenta.

---

## 1. Propósito y resultado esperado

**Definido con suficiencia.** §1 enuncia el propósito en una frase (ejecutar las Etapas 2, 3, 4, 5, 7 y 8 en local, verificar en 5175 y 5185, dejar commits para que Eneas publique) y un alcance negativo de ocho puntos que coincide con las reglas de `CLAUDE.md` (no push, no datos directos en Supabase, no secretos, no decisiones de negocio, no correos reales, no `amend`, no rediseño sin instrucción).

El resultado observable está desglosado por tipo de corrida y es concreto (commit, ambos puertos, objeto leído de vuelta, `PENDIENTES.md`, Fase A de bóveda).

Observación: el propósito cubre **seis etapas heterogéneas** con requisitos distintos. Para la prueba controlada del Prompt 06 el método exige un solo caso; ver §8 de este informe.

## 2. Entrada mínima necesaria

**Definida, con faltantes declarados por el propio blueprint.** §3 separa la entrada común (tarea acotada, contexto vigente, árbol limpio, sandbox operable) de la entrada adicional para etapas con backend real. Los faltantes están nombrados, no ocultos:

| Entrada | Estado hoy | Quién la resuelve | Efecto |
|---|---|---|---|
| Decisión: reiniciar el proyecto Supabase actual o crear uno nuevo | No tomada | Eneas | **Bloquea** cualquier corrida de las Etapas 2, 3, 4, 7 y 8 |
| `.env.produccion.local` con URL y anon key del proyecto decidido | No existe (verificado: solo existe la plantilla `.env.produccion.local.example`) | Eneas | **Condiciona** la verificación de Etapas 4 y 5 en 5185; no afecta la Etapa 2 |
| Vía para ejecutar SQL en Supabase | Declarada: SQL Editor del dashboard operado por Eneas; en la máquina no hay CLI de Supabase, `psql` ni MCP | Eneas confirma | Condiciona: la corrida depende de que Eneas ejecute y pegue el resultado |
| Tres usuarios de prueba de Auth (uno por rol) | No existen | Eneas | Bloquea la Etapa 3 (validación de RLS) y la Etapa 4 |
| Cuenta SMTP de Google Workspace, remitente, credenciales, destinatarios de prueba | No definidos | Eneas | Bloquea el tramo de envío de la Etapa 8 |

Caso real anonimizado: **disponible** (§3: base demo, semilla ficticia en `src/datos/semilla.js`, usuarios en `src/datos/acceso-local.json`, SQL en `supabase/`). Falta que Eneas **elija** cuál de los cinco casos del Test Pack se usará; el Test Pack aún no existe (Prompt 02), así que este faltante es de orden, no de información.

## 3. Salida verificable

**Definida y verificable por un humano sin confiar en el agente.** §4 da, por corrida, el artefacto y la condición obligatoria, y enumera cómo lo comprueba Eneas por su cuenta (`git log`/`git show`, abrir 5175 y 5185, Table Editor/SQL Editor, repetir la suite RLS, `git grep` de secretos). El criterio de "salida correcta" está en una frase y es falsable.

Faltante: la **suite RLS** que §4 y §10 usan como evidencia de la Etapa 3 **no existe todavía** en el repo (verificado: no hay archivos de prueba en `src/` ni fuera). El plan (`docs/PLAN-FASE3.md`, Etapa 3) ya la contempla como entregable de esa etapa, de modo que no es una herramienta nueva; pero mientras no exista, la Etapa 3 **no tiene salida verificable** y no puede darse por buena. Esto condiciona la Etapa 3, no la Etapa 2.

## 4. Dependencias y accesos ya definidos

**Inventariados solo con lo existente.** §6 lista once herramientas con permiso, alcance, aprobación y registro; ninguna es propuesta. Se verificó en la sesión que Node 24, npm 11, Git 2.50 y el navegador integrado (`.claude/launch.json` con `sandbox` y `prod-local`) existen, y que **no** existen `supabase`, `psql` ni `gh`. El remoto `origin` está configurado por SSH pero el blueprint declara que no se usa desde la terminal, coherente con `CLAUDE.md`.

La clasificación de acciones (lectura / análisis / creación / modificación / comunicación externa / irreversible) está hecha, y la lista de herramientas que no deben conectarse es explícita (`service_role` accesible, Resend, WhatsApp API, credenciales de GitHub en terminal, MCP/CLI de Supabase no autorizados).

Dependencia crítica identificada: **toda acción sobre el backend real pasa por Eneas en el dashboard.** El agente prepara y lee de vuelta lo que Eneas pegue o lo que la app consulte con la anon key. Esto es correcto para una prueba controlada, pero implica que la evidencia de backend depende de un paso manual que debe quedar registrado en la corrida.

## 5. Responsable humano del proceso

**Nombrado.** §8: responsable del proceso y operador = Eneas (Artica Digital); dueño del negocio = Juan Antonio González Plata, con las decisiones que le corresponden listadas. La escalación está definida (Eneas → Juan Antonio para negocio).

Hallazgo declarado por el propio blueprint: **responsable y operador son la misma persona.** Quien instruye, aprueba y publica coincide. No impide la prueba controlada, pero la evidencia leída de vuelta y el Registro de Corrida (Prompt 05) son la única compensación. Queda como pendiente de Eneas decidir si añade revisor.

## 6. Riesgos operativos previsibles

**Cubiertos con detección, contención, reversión y responsable** (§10, catorce riesgos). Incluye los tres que la plantilla exige siempre:
- Datos sensibles y marco legal: CURP, RFC y bloque clínico bajo la LFPDPPP; contención por tabla aparte, política propia y `GRANT` por columna; aviso de privacidad y retención pendientes de Juan Antonio.
- Costo de acciones externas: créditos de Netlify por push, correos reales en Etapa 8, SQL en proyecto equivocado.
- Pérdida o inconsistencia de datos: divergencia `almacen.js` / `01-schema.sql`, paridad 5175/5185, reescritura de historial.

Dos riesgos están sustentados en hechos verificados en la sesión y merecen decisión de Eneas antes de tocar el backend:
- La **anon key del proyecto Supabase actual estuvo versionada** (`git log --all -- .env`: agregada en `9f3d271`, retirada en `5e2ed8a`); el historial vive en GitHub. Si ese proyecto se reutiliza, la protección real será RLS; rotar la key es decisión de Eneas.
- Hay un **.docx con un token de GitHub dentro de la carpeta del repo** (`Dos varios /`, ignorada por git, pendiente de mover según `docs/PENDIENTES.md`). El agente declara que no lo abre ni lo versiona.

No se detectan riesgos omitidos que impidan la prueba. La categoría "salida del modelo" (afirmar algo no ejecutado) está cubierta por la regla cardinal de §9.

## 7. Criterios que hoy todavía bloquean la ejecución

Separados por alcance, porque el agente tiene corridas de dos naturalezas:

**Corrida de alcance local** (cambio de código/docs, verificación en 5175 y 5185 en modo local, commit): **ningún criterio bloquea hoy.** Contexto, herramientas, salida verificable, responsable y condiciones de paro están definidos.

**Corrida que toca el backend real** (Etapas 2, 3, 4, 7, 8): bloquean o condicionan, en este orden:

| # | Criterio | Tipo | Quién lo levanta |
|---|---|---|---|
| B1 | Proyecto Supabase decidido (reiniciar el actual o crear uno nuevo) | **Bloquea** todas las etapas de backend | Eneas |
| B2 | Confirmación de que Eneas ejecutará el SQL en el SQL Editor y pegará el resultado (o definición de otra vía) | Condiciona la Etapa 2 | Eneas |
| B3 | Decisión sobre la anon key en el historial de git (rotar o no), si el proyecto actual se reutiliza | Condiciona; no bloquea la Etapa 2 | Eneas |
| B4 | `.env.produccion.local` creado | Condiciona Etapas 4–5 (verificación en 5185); no afecta la Etapa 2 | Eneas |
| B5 | Tres usuarios de prueba de Auth y la suite RLS escrita | Bloquea la Etapa 3 | Eneas (usuarios); la suite es entregable de la propia etapa |
| B6 | SMTP de Workspace, remitente, credenciales y destinatarios de prueba | Bloquea el envío de la Etapa 8 | Eneas |
| B7 | Caso del Test Pack elegido para la prueba controlada | Orden del método (Prompts 02 → 06) | Eneas |

Nada de lo anterior requiere abrir un proyecto nuevo ni rediseñar el agente: son decisiones y archivos de configuración que el blueprint ya identifica con nombre.

## 8. Estado final

### READY WITH CONDITIONS

- **READY** para una prueba controlada de **alcance local** hoy mismo.
- **BLOCKED** para cualquier corrida sobre el backend real hasta que Eneas resuelva **B1** (proyecto Supabase) y confirme **B2** (vía de ejecución del SQL). B3 y B4 se resuelven en el mismo movimiento y no cuestan una sesión aparte.

Caso de uso único elegido para la prueba controlada (cierre del Prompt 01): **Etapa 2 — aplicar `supabase/01-schema.sql` al proyecto Supabase decidido y leer de vuelta las 30 tablas, FKs e índices.** Razones, todas del propio blueprint y del método: es la primera acción sobre el backend real y el motivo por el que este método se aplica a Nexo Pilates antes de tocarlo (`Code/Blueprint a SO/CLAUDE.md`); su entrada es la más pequeña (B1 + B2); su salida es la más verificable (`information_schema.tables` = 30); y su riesgo está contenido porque la base es demo y la ejecución es humana. Si Eneas prefiere no esperar B1, el caso alterno es una corrida de alcance local, que hoy está READY; la elección es suya (`[PENDIENTE · Eneas]`).

Mínimo a corregir antes de la corrida elegida (no se abre proyecto nuevo):
1. Eneas decide B1 y lo anota en `docs/PENDIENTES.md` (el pendiente ya existe con fecha 20-sep-2026).
2. Eneas confirma B2.
3. Eneas decide B3 y, si aplica, crea `.env.produccion.local` (B4) en el mismo momento.

Siguientes prompts del método, en orden: 02 Test Pack → 03 Guardrails → 04 Runbook → 05 Registro de corrida → 06 Prueba controlada (con el caso elegido) → 07 Incidentes → 08 Release Gate.

---

## Adenda 2026-09-20 · decisiones posteriores a la auditoría

- **B1 resuelto por Eneas: se crea un proyecto Supabase nuevo** para la Fase 3. El proyecto actual (el de `.env`, con la tabla `estado` jsonb de Fase 2) queda para el sitio anterior hasta que se apague.
- **B3 queda sin efecto**: la anon key que estuvo en el historial (`9f3d271`→`5e2ed8a`) pertenece al proyecto viejo y no dará acceso al nuevo.
- Pendiente para que la Etapa 2 pase a READY: Eneas crea el proyecto en el dashboard de Supabase y anota su URL y anon key en `.env` y `.env.produccion.local` (B4); confirma B2 (él ejecuta el SQL en el SQL Editor). Cuando se publique, las variables de Netlify (`VITE_SUPABASE_URL`, `VITE_SUPABASE_LLAVE_PUBLICA`) deben apuntar al proyecto nuevo.
