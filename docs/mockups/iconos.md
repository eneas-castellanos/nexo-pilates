# Iconografía de Nexo Pilates — comparativa y recomendación

**Fecha:** 19-nov-2026 · **Mockup:** [`iconos.html`](iconos.html) (ábrelo en el navegador) · **Generador:** [`generador-iconos.py`](generador-iconos.py)

Exploración de diseño. **Todavía no se cambió ningún icono en `src/`**: el entregable es el mockup y esta recomendación.

---

## 1. Qué hay hoy

La app heredó del monolito de Fase 2 el uso de **emojis como iconografía funcional**. Barrido de `src/` en el commit `82e1fa8`:

| | |
|---|---|
| Símbolos distintos | **81** |
| Apariciones | **279** |
| Archivos afectados | **33** |

El problema no es estético nada más:

1. **No los dibujamos nosotros.** El emoji lo rendea el sistema operativo. `🎟️` es azul en Mac, morado en Android y gris en Windows; `🧑‍🏫` se parte en dos glifos (`🧑` + `🏫`) donde no hay soporte de ZWJ, que es exactamente lo que se ve hoy en el mapa de sala. Ningún emoji respeta la paleta oficial ni el peso del trazo de Zalando Sans Expanded.
2. **No heredan color.** Un emoji dentro de un chip rojo sigue siendo multicolor: rompe *The Pale Pair Rule* del `DESIGN.md`.
3. **No se alinean.** Cada emoji trae su propia caja y línea base, por eso los botones `.btn.mini.ghost` de las filas quedan desalineados respecto al texto.
4. **Tamaño fijo por tipografía.** No hay manera de pedir «este a 20 px y este a 44 px» sin tocar `font-size`.
5. **Accesibilidad.** El lector de pantalla lee «carita», «boleto», «casa» en medio de la frase.

`DESIGN.md` registra hoy, en *Key Characteristics*: «Emojis como iconografía funcional en menú, secciones y chips: parte del sistema heredado, no decoración». Esa línea se actualiza cuando se adopte una familia.

### Inventario por función

El mockup compara **24 iconos** que cargan el trabajo real, agrupados como los pidió la tarea:

| Grupo | Iconos | Dónde viven |
|---|---|---|
| Navegación | inicio, agenda, alumnos, invitados, profesores, paquetes, salas, punto de venta, pagos, reportes | `admin/Layout.jsx` (23 emojis) |
| Acciones de fila | editar, borrar, confirmar, cerrar, agregar, exportar | las 16 vistas de administración y los modales |
| Estados | asistió, falta, pendiente, alerta de salud, cumpleaños | `Inicio.jsx`, `Agenda.jsx`, `ModalClase.jsx`, chips |
| Portales | check-in, créditos, historial | `PortalAlumno.jsx`, `PortalProfesor.jsx`, `Kiosko.jsx` |

(Más un icono de menú para la barra superior móvil, que hoy es `☰`.)

> **Nota:** `src/` se está moviendo mientras se escribe esto (la sesión paralela de créditos por uso y layout del estudio ya rescribió `Salas.jsx` en `82e1fa8`). Los conteos por archivo de abajo son del mismo commit y son **indicativos**; la agrupación por función no cambia.

---

## 2. Las cuatro familias

| Familia | Carácter | Construcción |
|---|---|---|
| **Trazo fino** | El estándar discreto. No compite con nada. | 1.5 px, remates y uniones redondeadas, rejilla de 24, más detalle |
| **Trazo Nexo** | La expandida de la marca traducida a icono. Ancho, seguro, geométrico. | 1.95 px, remates planos, uniones en ángulo, ángulos de 90°/45°, menos detalle |
| **Sólido arena** | Máxima legibilidad. La más «app». | Siluetas rellenas, sin línea, esquinas generosas, huecos con `fill-rule="evenodd"` |
| **Dúo tono marca** | El par tinta + fondo del sistema, llevado al icono. | El dibujo de Trazo Nexo en dos capas: relleno del mismo tono al 17 % + línea de 1.6 px |

Las cuatro usan `currentColor`, así que el icono toma el color del texto que lo rodea sin una sola regla extra: marino sobre el lienzo, blanco sobre la barra lateral, tinta semántica dentro de un chip.

---

## 3. Recomendación: **Trazo Nexo**

Con una regla de excepción: **los estados van en Sólido** (ver §3.3).

### 3.1 Por qué Trazo Nexo

- **Peso.** El público del estudio incluye adultas mayores, y la app se usa de pie, con prisa y a plena luz —`DESIGN.md` lo registra como la razón de que las tintas semánticas se oscurezcan a 4.5:1—. Una línea de 1.5 px a 20 px sobre lienzo de arena es justo el defecto que ya se corrigió en el texto gris; no tiene sentido reintroducirlo en los iconos. 1.95 px aguanta.
- **La barra lateral es oscura y los items van al 68 % de opacidad** (`.nav-btn{opacity:.68}`). Ahí Trazo fino se desvanece: míralo en la tira marina del mockup, puestas una al lado de la otra la diferencia es evidente.
- **Convive con la tipografía.** Zalando Sans Expanded es ancha, geométrica y de 600. Un icono de hairline redondeado la contradice; uno de remate plano y construcción geométrica es el mismo gesto.
- **No rompe *The Single Accent Rule*.** Es línea, no mancha de color.

### 3.2 Por qué no las otras

- **Trazo fino** — correcto, pero genérico (se ve como cualquier app de SaaS) y demasiado liviano para este caso de uso.
- **Sólido arena** — el más legible de los cuatro, pero 10 siluetas rellenas en la barra lateral pesan demasiado para un sistema cuya nota es «el salón en calma»; convierte el menú en un bloque de manchas.
- **Dúo tono marca** — es bonito y es el más «de marca», pero a 20 px el relleno y la línea se empastan, y a 44 px en móvil se nota que son dos capas. Además duplica el trabajo si algún día hay que ajustar un dibujo. Vale la pena conservarlo como **variante de los iconos grandes** (tarjetas de estadística del Inicio, hero de los portales), no como la familia base.

### 3.3 La excepción: estados en Sólido

`asistió`, `falta`, `pendiente`, `alerta de salud` casi siempre viven **dentro de un chip de 11.5 px**, que ya trae su par tinta + fondo pálido. Ahí la silueta rellena se lee de un golpe y la línea no. Es la misma lógica de *The Pale Pair Rule*: el color lo pone el chip, el icono solo pone la forma.

Regla práctica: **línea en navegación y acciones, relleno dentro de chips y badges.** Son 4 dibujos en sólido, no una segunda familia completa.

---

## 4. Cómo se implementa

### 4.1 Componente `Icono`, no sprite ni librería

Recomiendo **un solo componente con un mapa de trazados**, en `src/ui/Icono.jsx`:

```jsx
// Iconos del sistema. Familia Trazo Nexo: rejilla de 24, trazo de 1.95,
// remates planos. Heredan el color del texto (currentColor).
const TRAZOS = {
  inicio:  ["M5.2 10.4V20.4h13.6V10.4", "M3 11.6 12 4.4l9 7.2", "M9.8 20.4v-6.4h4.4v6.4"],
  agenda:  ["M3 6.6h18V21H3Z", "M3 11.2h18", "M7.6 3.4v3.2", "M16.4 3.4v3.2"],
  // …
};
const RELLENOS = { asistio: [...], falta: [...], pendiente: [...], salud: [...] };

export default function Icono({ n, px = 20, titulo }) {
  const relleno = RELLENOS[n];
  const d = relleno || TRAZOS[n];
  if (!d) return null;
  return (
    <svg className="ico" width={px} height={px} viewBox="0 0 24 24" aria-hidden={!titulo}
      role={titulo ? "img" : undefined}
      {...(relleno
        ? { fill: "currentColor" }
        : { fill: "none", stroke: "currentColor", strokeWidth: 1.95,
            strokeLinecap: "butt", strokeLinejoin: "miter" })}>
      {titulo && <title>{titulo}</title>}
      {d.map((p, i) => <path key={i} d={p} />)}
    </svg>
  );
}
```

Por qué así y no de otra forma:

| Opción | Veredicto |
|---|---|
| **Componente con mapa de trazados** ✅ | Un archivo, sin red, sin build extra, sin dependencias. Los iconos entran en el bundle de JS ya minificado (~6 KB para los 25). Es trivial añadir uno. |
| Sprite SVG en `public/` + `<use href="/iconos.svg#agenda">` | Una petición HTTP más y un archivo que hay que mantener sincronizado a mano. El mockup lo usa internamente solo porque ahí los 25 iconos se repiten 6 veces y había que evitar 600 copias. En la app cada icono aparece una vez por render. **Además hay que borrar `public/icons.svg`**, que es un resto de la plantilla de Vite (trae un icono de Bluesky) y no lo usa nadie. |
| `lucide-react`, `phosphor-react`, etc. | Una dependencia nueva, ~50 KB, y el carácter lo decide la librería, no la marca. Además ninguna trae «sala de reformers», «paquete de clases» ni «check-in de instructor» con el metafórico del estudio. |

Los 25 trazados de la familia elegida se copian tal cual del generador (`generador-iconos.py`, diccionario `F2` para Trazo Nexo y `F3` para los cuatro estados sólidos).

### 4.2 Qué cambia en cada llamada

```diff
- { items: [["clientes", "👥 Alumnos"], …] }
+ { items: [["clientes", <><Icono n="alumnos" px={22}/> Alumnos</>], …] }

- <button className="btn mini ghost" onClick={…}>✏️</button>
+ <button className="btn mini ghost" title="Editar" onClick={…}><Icono n="editar"/></button>

- <span className="chip azul">🕓 Al 1er uso</span>
+ <span className="chip azul"><Icono n="pendiente" px={14}/> Al 1er uso</span>
```

Nada más: `.nav-btn`, `.chip` y `.btn` ya son `display:flex` con `gap`, así que el icono se acomoda solo.

### 4.3 Costo por archivo

Emojis por archivo en `82e1fa8`. «Sesión» = un bloque de trabajo continuo, no días.

| Archivo | Emojis | Trabajo |
|---|---:|---|
| `vistas/admin/Inicio.jsx` | 40 | Alto — tarjetas de alerta, cumpleaños, clases de hoy; varios emojis son decorativos (`✨ 🎉 🎈 🎁 💤 🤍`) y la decisión real es **cuáles se van sin reemplazo** |
| `vistas/admin/Layout.jsx` | 23 | Medio — 18 items de menú, mecánico pero toca el archivo más visible |
| `datos/api.js` | 23 | **Decisión aparte, ver §4.4** — son mensajes de toast, no iconos de UI |
| `vistas/admin/ModalPerfil.jsx` | 20 | Alto — ficha, bloque clínico, paquetes, historial; muchos son etiquetas de campo |
| `vistas/admin/ModalClase.jsx` | 16 | Medio |
| `vistas/admin/ModalesCompra.jsx` | 15 | Medio |
| `vistas/admin/Agenda.jsx` | 15 | Medio — banderas de ocupación y check-in |
| `vistas/PortalAlumno.jsx` | 14 | Medio |
| `vistas/PortalProfesor.jsx` | 12 | Medio |
| `vistas/admin/Reportes.jsx` | 12 | Bajo — casi todos son encabezados de sección |
| `vistas/admin/POS.jsx` · `Pagos.jsx` | 9 c/u | Bajo |
| `vistas/Login.jsx` · `admin/Cupones.jsx` | 7 c/u | Bajo |
| `admin/ModalCliente.jsx` | 6 | Bajo |
| `admin/MapaSala.jsx` · `admin/Respaldo.jsx` | 5 c/u | Bajo — `MapaSala` es donde más se nota el `🧑‍🏫` roto |
| 10 archivos con 3–4 | 34 | Bajo — Invitados, Profesores, CatálogoClases, CardsEstudio, Salas, Productos, Paquetes, ModalVenta, Avisos, Clientes |
| 5 archivos con 1–2 | 7 | Trivial — NavMeses, Egresos, CampoFoto, Kiosko, ModalClaseForm, estudio.js |
| **Total** | **279** | **~4 sesiones**: 1 para dibujar y cerrar `Icono.jsx`, 1 para Layout + las 16 vistas de administración simples, 1 para Inicio + ModalPerfil + ModalClase, 1 para los tres portales y el repaso de los dos ambientes |

### 4.4 La decisión que hay que tomar antes de empezar: `api.js`

Los 23 símbolos de `datos/api.js` **no son iconos de interfaz**: están dentro de los mensajes que devuelven las mutaciones (`{ ok, mensaje }`), que `useAccion` pasa al toast. Por ejemplo `"⛔ El paquete ya venció"` o `"✓ Asistencia marcada"`.

Dos caminos:

- **A — dejarlos como texto.** Cero trabajo, pero el toast sigue siendo el único lugar de la app con emojis. Inconsistente.
- **B — que el mensaje lleve tono, no emoji** (`{ ok:false, tono:"error", mensaje:"El paquete ya venció" }`) y que el componente de toast dibuje el `Icono` que corresponda. Es lo correcto y además deja los mensajes limpios para cuando la Etapa 8 los mande por correo, donde un emoji en el asunto se ve mal. Cuesta tocar `datos/api.js`, `ui/useAccion.js` y `ui/Toast.jsx`.

**Recomiendo B**, pero como un cambio aparte del de iconografía, porque toca la capa de datos y la sesión paralela también está ahí.

---

## 5. ¿Hay que tocar `src/estilos.css`?

**Sí, pero poco: una regla nueva y tres ajustes.** Ninguna familia obliga a más que otra; esto aplica igual a las cuatro.

```css
/* Iconos del sistema (src/ui/Icono.jsx) */
.ico{display:block;flex-shrink:0}
```

Ajustes:

1. **`.btn.mini{padding:5px 13px}`** (línea 111) — está calculado para un glifo de emoji. Con un SVG de 20 px el botón queda ancho; baja a `5px 9px` en los botones que solo llevan icono, o añade `.btn.mini.solo-ico{padding:6px}`.
2. **`.alerta-ico{font-size:17px}`** (línea 149) — es la cajita de 38 px de las alertas del Inicio; el `font-size` deja de servir y hay que pasar el tamaño por la prop `px` del componente.
3. **`.hamb{font-size:20px}`** (línea 273) — igual, el `☰` sale y entra `<Icono n="menu" px={22}/>`.

Lo que **no** hay que tocar: `.nav-btn`, `.chip` y `.btn` ya son `display:flex`/`inline-flex` con `gap`, y los colores salen de `currentColor`, así que ni una variable nueva ni un color nuevo. La paleta y las tipografías quedan exactamente como están.

---

## 6. Lo que falta decidir (es tuyo, no mío)

1. **Familia.** Mi voto: Trazo Nexo, con estados en Sólido.
2. **Cuántos emojis decorativos desaparecen sin reemplazo.** `Inicio.jsx` tiene `✨ 🎉 🎈 🎁 💤 🤍 😉`: son tono, no función. Un icono gris en su lugar sería peor que nada. Yo los quitaría.
3. **`api.js`: camino A o B** (§4.4).
4. **Si Dúo tono se queda como variante grande** en tarjetas de estadística y hero de los portales.

Con eso decidido, el siguiente paso es dibujar `src/ui/Icono.jsx` y migrar `Layout.jsx` primero, que es donde el cambio se ve de inmediato en los dos ambientes.
