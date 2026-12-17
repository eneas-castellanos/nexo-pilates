/* Temas de color del escritorio.
 *
 * Eneas elige UN tono de la paleta del manual `IDENTIDAD NEXO` como lienzo
 * (el fondo de la aplicación) y de ahí se deriva el resto de la combinación:
 * superficie de tarjeta, tinta, grises, líneas, acento, botón primario,
 * barra lateral y los cinco pares semánticos.
 *
 * Sobre esa base puede además fijar dos piezas a mano, desde *Sistema →
 * Colores* (3-dic-2026): el **tono de la barra lateral** —que es como se elige
 * si la barra se quiere clara u oscura— y el **acento**. Las dos admiten
 * «automático», que es la derivación de siempre, así que la combinación por
 * omisión no cambió. Lo que el estudio elige es el tono del manual; si ese
 * tono no puede cargar texto legible se ajusta solo, igual que el lienzo
 * Madera Miel, que se usa al 55 % por la misma razón.
 *
 * La derivación no es una tabla de colores escrita a mano: cada valor se
 * calcula mezclando sobre la superficie real y se corrige hasta alcanzar su
 * objetivo de contraste. Así, si mañana el estudio cambia un hex del manual,
 * los temas se recalculan solos y ninguno se queda por debajo del mínimo.
 *
 * Objetivos (WCAG 2.1): 4.5:1 para texto, 3:1 para componentes de interfaz
 * (1.4.11). Lo verifica `npm run prueba:temas`, que falla si algún tema se
 * sale de objetivo; correrlo si se toca la paleta o la derivación.
 */

/* ---- Paleta del manual (docs/IDENTIDAD NEXO.pdf) ---- */
export const PALETA = {
  alabastro: { nombre: "Alabastro", hex: "#FAF5EF" },
  blush: { nombre: "Blush Ballet", hex: "#E8C1C5" },
  champagne: { nombre: "Luz Champagne", hex: "#F8D1AA" },
  miel: { nombre: "Madera Miel", hex: "#AA794D" },
  ciruela: { nombre: "Ciruela Cacao", hex: "#3B1C24" },
  onix: { nombre: "Ónix Mate", hex: "#241F20" },
};

/* ---- Color: utilidades ---- */
const aRgb = h => { h = h.replace("#", ""); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const aHex = c => "#" + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("").toUpperCase();
const canal = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
export const luminancia = h => { const [r, g, b] = aRgb(h).map(canal); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export function contraste(a, b) { const x = luminancia(a), y = luminancia(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
/** Mezcla `color` sobre `fondo` con opacidad `p` (0–1). */
export function mezclar(color, fondo, p) { const a = aRgb(color), b = aRgb(fondo); return aHex(a.map((v, i) => v * p + b[i] * (1 - p))); }
const esOscuro = h => luminancia(h) < 0.35;
/** Versión rgba() de un hex, para anillos de foco y sombras. */
const rgba = (h, a) => { const [r, g, b] = aRgb(h); return `rgba(${r},${g},${b},${a})`; };

/**
 * Lleva `color` hacia blanco o negro —lo que haga falta— hasta alcanzar
 * `objetivo` de contraste contra `fondo`. Si no se alcanza, devuelve el
 * extremo más legible que encontró.
 *
 * `destino` normalmente se adivina del fondo, y ese default es el que usan los
 * seis temas. PERO EL UMBRAL DE `esOscuro` ESTÁ CALIBRADO PARA LAS SUPERFICIES
 * DEL TEMA, que son casi blancas o ciruela profundo, no para los tonos medios:
 * Madera Miel (#AA794D) tiene luminancia 0.228, así que cuenta como fondo
 * oscuro y la tinta se va hacia el blanco, cuando ahí el negro contrasta más
 * (5.55:1 contra 3.78:1) y es lo único que llega al objetivo. Por eso quien
 * sabe hacia dónde quiere ahondar lo puede decir.
 */
export function asegurarContraste(color, fondo, objetivo, destino = esOscuro(fondo) ? "#FFFFFF" : "#000000") {
  if (contraste(color, fondo) >= objetivo) return color;
  let mejor = color, mejorC = contraste(color, fondo);
  for (let p = 0.04; p <= 1.0001; p += 0.04) {
    const c = mezclar(destino, color, p), v = contraste(c, fondo);
    if (v > mejorC) { mejor = c; mejorC = v; }
    if (v >= objetivo) return c;
  }
  return mejor;
}

/**
 * Lleva `base` hacia negro o blanco —según de qué lado esté— hasta que pueda
 * cargar texto a `objetivo`. Es lo que permite ofrecer los seis tonos del
 * manual como barra lateral: Madera Miel pleno solo llega a 3.4:1 con texto
 * alabastro encima, así que se ahonda hasta que el texto se lee. El matiz no
 * se toca; solo la profundidad.
 */
export function fondoLegible(base, objetivo = 4.5) {
  const haciaOscuro = esOscuro(base);
  const txt = haciaOscuro ? PALETA.alabastro.hex : PALETA.onix.hex;
  let mejor = base, mejorC = contraste(txt, base);
  if (mejorC >= objetivo) return base;
  for (let p = 0.04; p <= 1.0001; p += 0.04) {
    const f = mezclar(haciaOscuro ? "#000000" : "#FFFFFF", base, p);
    const v = contraste(txt, f);
    if (v > mejorC) { mejor = f; mejorC = v; }
    if (v >= objetivo) return f;
  }
  return mejor;
}

/* ---- Lienzos disponibles ----
 * Cada entrada dice solo lo que NO se puede calcular: qué tono de la paleta
 * hace de superficie, de tinta, de acento y de acción primaria. Todo lo demás
 * (grises, líneas, tintes, semánticos, barra lateral) se deriva de esos cuatro.
 *
 * El criterio del manual — sobre fondo claro el logo va en tono oscuro y al
 * revés — se aplica igual a la interfaz: en lienzos claros la tinta es Ónix
 * Mate y la acción es Ciruela Cacao; en lienzos oscuros la tinta es Alabastro
 * y la acción es un tono cálido claro con texto oscuro encima.
 */
export const LIENZOS = [
  {
    id: "alabastro", nombre: "Alabastro", tono: PALETA.alabastro.hex,
    descripcion: "El lienzo de siempre. Papel cálido, tarjetas blancas, ciruela para lo importante.",
    superficie: "#FFFFFF", tinta: PALETA.onix.hex, acento: PALETA.miel.hex, principal: PALETA.ciruela.hex,
    /* Este tema no se deriva: son los valores afinados a mano contra la
       interfaz real en la pasada de pulido, y los que documenta DESIGN.md.
       La derivación los acerca pero no los clava, y no tiene sentido que el
       tema que usa todo el mundo se mueva medio tono por un redondeo.
       Pasa las mismas comprobaciones de contraste que los otros cinco. */
    tokens: {
      "--verde-tinte": "#F7EADC", "--bosque": "#2A1319",
      "--arena": "#F3E6D6", "--arena-sutil": "#FCF9F4",
      "--linea": "#EDE1D1", "--linea-fuerte": "#D8C0A4",
      "--gris": "#6E6159", "--terra": "#6E5B4A",
      "--rojo-bg": "#FAE6E1", "--ambar-bg": "#F9EEDB", "--ok-bg": "#EEF1E7",
      "--azul-bg": "#E9EDF2", "--morado-bg": "#F7E7EA", "--ocupado-bg": "#F6EBDC",
      "--barra-txt": "#F0E5DA", "--toast-bg": "#2A1319", "--toast-txt": "#FAF5EF",
      "--rojo-bg-hover": "#F5DCD5", "--morado-vivo": "#B05A72",
    },
  },
  {
    id: "champagne", nombre: "Luz Champagne", tono: PALETA.champagne.hex,
    descripcion: "Más dorado y más cálido. El acento sube a miel honda para no perderse en el fondo.",
    superficie: "#FFFCF8", tinta: PALETA.onix.hex, acento: "#8F6338", principal: PALETA.ciruela.hex,
  },
  {
    id: "blush", nombre: "Blush Ballet", tono: PALETA.blush.hex,
    descripcion: "El rosa del punto del isotipo como lienzo. El acento pasa a blush honda.",
    superficie: "#FFFDFD", tinta: PALETA.onix.hex, acento: "#93485C", principal: PALETA.ciruela.hex,
  },
  {
    id: "miel", nombre: "Madera Miel", tono: "#D5B392",
    descripcion: "Madera lavada sobre alabastro. El tono pleno del manual no sirve de lienzo —es un tono medio y el texto secundario encima no llega a 4.5:1—, así que se usa al 55 % y se reserva pleno para el acento.",
    superficie: "#FFFCF8", tinta: PALETA.onix.hex, acento: "#7F5730", principal: PALETA.ciruela.hex,
  },
  {
    id: "ciruela", nombre: "Ciruela Cacao", tono: PALETA.ciruela.hex,
    descripcion: "Modo oscuro de marca. Tinta alabastro y champagne como acento y botón.",
    superficie: "#4A2630", tinta: PALETA.alabastro.hex, acento: PALETA.champagne.hex, principal: PALETA.champagne.hex,
  },
  {
    id: "onix", nombre: "Ónix Mate", tono: PALETA.onix.hex,
    descripcion: "El más sobrio. Negro de marca con blush de acento; útil de noche en el estudio.",
    superficie: "#312B2C", tinta: PALETA.alabastro.hex, acento: PALETA.blush.hex, principal: PALETA.blush.hex,
  },
];

export const LIENZO_POR_DEFECTO = "alabastro";
export const lienzoPorId = id => LIENZOS.find(l => l.id === id) || LIENZOS[0];

/* Los seis tonos del manual, como opciones elegibles para la barra lateral y
   para el acento. "auto" es la derivación de siempre y es lo que trae el
   estudio por omisión: mientras los dos estén en automático, la combinación
   es exactamente la de antes de que existiera este módulo. */
export const TONOS = Object.entries(PALETA).map(([id, p]) => ({ id, ...p }));
export const esAuto = v => !v || v === "auto";
const tonoPorId = id => (PALETA[id] || PALETA.ciruela).hex;

/* Bases de los seis pares semánticos. Son señales de estado, no marca: se
 * conservan en todos los temas y solo se recalculan contra la superficie.
 *
 * `ocupado` es el único que sale de la paleta del manual: es Madera Miel
 * oscurecido hasta que contrasta. Un lugar apartado se pintaba de rojo, y eso
 * es una alarma (Eneas, 14-dic-2026): que una alumna aparte su lugar es la
 * operación normal del estudio. El rojo se reserva para lo que sí es un
 * problema, que es una cama fuera de servicio. */
const SEMANTICOS = {
  rojo: "#B23A2B", ambar: "#8A6224", ok: "#5C6E44", azul: "#4A5A72", morado: "#93485C",
  ocupado: "#8C5F33",
};

/**
 * La barra lateral, con sus ocho tokens.
 *
 * En automático es la regla de siempre: un tono más hondo que el lienzo, para
 * que el escritorio tenga un borde y no se funda con el contenido. Si el
 * estudio fija un tono del manual, ese tono manda y de su luminancia sale
 * todo lo demás —la tinta, el filete, el elemento activo y hasta qué versión
 * del logotipo toca—, que es la regla del manual aplicada a la interfaz:
 * sobre fondo claro el logo va oscuro y al revés.
 */
function derivarBarra(tonoBarra, lienzo, oscuroLienzo, acento) {
  const auto = esAuto(tonoBarra);
  const a = auto
    ? (oscuroLienzo ? mezclar("#000000", lienzo, 0.3) : PALETA.ciruela.hex)
    : fondoLegible(tonoBarra === "miel" ? PALETA.miel.hex : tonoPorId(tonoBarra));
  const clara = !esOscuro(a);
  const b = auto
    ? (oscuroLienzo ? mezclar("#000000", lienzo, 0.55) : PALETA.onix.hex)
    : mezclar("#000000", a, clara ? 0.05 : 0.26);

  let txt = mezclar(clara ? PALETA.onix.hex : PALETA.alabastro.hex, a, clara ? 0.94 : 0.88);
  for (const fondo of [a, b]) txt = asegurarContraste(txt, fondo, 4.5);

  /* La marca —la pleca del elemento activo y la raya bajo el logotipo— es lo
     único de la barra que lleva color propio: en una barra oscura es la tinta
     clara; en una barra clara sería invisible, así que toma el acento, que ya
     viene corregido a 3:1. */
  const marca = clara ? asegurarContraste(acento, a, 3) : mezclar("#FFFFFF", a, 0.9);

  return {
    "--barra-a": a, "--barra-b": b, "--barra-txt": txt,
    "--barra-tenue": rgba(txt, 0.55),
    "--barra-hover": rgba(txt, clara ? 0.06 : 0.08),
    "--barra-activo": rgba(txt, clara ? 0.1 : 0.14),
    "--barra-activo-borde": rgba(txt, clara ? 0.14 : 0.09),
    "--barra-boton": rgba(txt, 0.12),
    "--barra-borde": mezclar(txt, a, clara ? 0.18 : 0.12),
    "--barra-marca": marca,
  };
}

/** ¿La barra quedó clara? Decide qué versión del logotipo pinta el escritorio. */
export function barraEsClara(opciones = {}) {
  if (esAuto(opciones.barra)) return false;
  return !esOscuro(fondoLegible(tonoPorId(opciones.barra)));
}

/**
 * Devuelve el mapa completo de variables CSS para un lienzo.
 * Las claves son los nombres de token tal cual los usa `estilos.css`.
 *
 * `opciones` lleva lo que el estudio fijó a mano en *Sistema → Colores*:
 * `{ acento, barra }`, cada uno el id de un tono del manual o "auto".
 */
export function derivarTema(idLienzo, opciones = {}) {
  const L = lienzoPorId(idLienzo);
  const sup = L.superficie, lienzo = L.tono, tinta = L.tinta;
  const oscuro = esOscuro(sup);

  /* Neutros intermedios. El manual pide que salgan de Luz Champagne, no de la
     tinta: mezclar el negro sobre el blanco da grises fríos que no son de esta
     marca. En lienzos claros el tono tibio es Madera Miel; en los oscuros es
     Luz Champagne, que es lo que levanta un fondo hondo sin enfriarlo. */
  /* Acento elegido a mano, si lo hay. Entra antes que los tintes porque
     `--verde-tinte`, el halo y el anillo de foco salen de él. */
  const acentoBase = esAuto(opciones.acento) ? L.acento : tonoPorId(opciones.acento);
  const acentoPropio = acentoBase !== L.acento;

  const tibio = oscuro ? PALETA.champagne.hex : PALETA.miel.hex;
  const linea = mezclar(tibio, sup, oscuro ? 0.22 : 0.26);
  const lineaFuerte = mezclar(tibio, sup, oscuro ? 0.4 : 0.48);
  const arena = mezclar(tibio, sup, oscuro ? 0.16 : 0.18);
  const arenaSutil = mezclar(tibio, sup, oscuro ? 0.07 : 0.05);
  const tinte = mezclar(acentoBase, sup, oscuro ? 0.2 : 0.16);

  /* Gris: es el texto secundario y aparece sobre cuatro fondos distintos
     —superficie, lienzo, chip gris (--arena) y fila en hover (--arena-sutil)—.
     Se corrige contra los cuatro, en orden de más claro a más oscuro, para que
     el último ajuste no rompa los anteriores. */
  let gris = mezclar(mezclar(tibio, tinta, 0.22), sup, oscuro ? 0.7 : 0.6);
  for (const fondo of [sup, lienzo, arenaSutil, arena]) gris = asegurarContraste(gris, fondo, 4.5);
  let terra = mezclar(tibio, gris, oscuro ? 0.3 : 0.22);
  for (const fondo of [sup, lienzo]) terra = asegurarContraste(terra, fondo, 4.5);

  /* Acento: no es texto, así que le basta 3:1 contra la superficie. Se mide
     también contra el lienzo, porque aparece sobre los dos fondos... y contra
     `--arena-sutil`, que es el TERCERO: la fila en hover y el fondo del plano
     de la sala. Entró con el anillo de foco del teclado, que es este mismo
     tono y se posa sobre el fondo que haya detrás del botón; sin este tercer
     fondo, el anillo caía a 2.55:1 en cinco de las 42 combinaciones de lienzo
     y acento, todas en los dos lienzos hondos. Se corrigen en orden, como el
     gris, para que el último ajuste no deshaga los anteriores. */
  let acento = acentoBase;
  for (const fondo of [sup, lienzo, arenaSutil]) acento = asegurarContraste(acento, fondo, 3);

  /* EL MISMO ACENTO, PERO CUANDO SE USA COMO TEXTO: 4.5:1 y no 3:1.
     Los números del índice editorial —«(01)»— se pintaban con `--verde`, que
     se mide como componente de interfaz; de las 84 combinaciones de lienzo y
     acento, 40 lo dejaban por debajo del mínimo de texto, el tema por omisión
     entre ellas, a 3.49:1. No sirve mandarlos a `--verde-osc`: ése es el
     ciruela de la acción primaria, es el MISMO en los seis acentos, y elegir
     otro acento en *Sistema → Colores* dejaría de verse ahí. Se ahonda el
     acento lo justo, así que el tono que el estudio eligió se conserva. */
  let acentoTxt = asegurarContraste(acento, sup, 4.5);
  acentoTxt = asegurarContraste(acentoTxt, lienzo, 4.5);

  /* Acción primaria: el relleno y su texto, que sí es texto. */
  const principal = L.principal;
  const principalHover = oscuro ? mezclar("#FFFFFF", principal, 0.18) : mezclar("#000000", principal, 0.22);
  const txtPrincipal = contraste(PALETA.alabastro.hex, principal) >= contraste(PALETA.onix.hex, principal)
    ? PALETA.alabastro.hex : PALETA.onix.hex;

  const barra = derivarBarra(opciones.barra, lienzo, oscuro, acento);

  /* Semánticos: en claro, tinta oscura sobre fondo pálido; en oscuro, fondo
     teñido y tinta clara. En los dos casos se corrige hasta 4.5:1. */
  const sem = {};
  for (const [k, base] of Object.entries(SEMANTICOS)) {
    const fondo = mezclar(base, sup, oscuro ? 0.26 : 0.12);
    sem[k] = asegurarContraste(base, fondo, 4.5);
    sem[k + "-bg"] = fondo;
  }

  return {
    /* Alias con nombre del manual */
    "--alabastro": PALETA.alabastro.hex, "--blush": PALETA.blush.hex, "--champagne": PALETA.champagne.hex,
    "--miel": PALETA.miel.hex, "--ciruela": PALETA.ciruela.hex, "--onix": PALETA.onix.hex,
    /* Lienzo y superficies */
    "--crema": lienzo, "--blanco": sup, "--tinta": tinta, "--gris": gris, "--terra": terra,
    "--arena": arena, "--arena-sutil": arenaSutil, "--linea": linea, "--linea-fuerte": lineaFuerte,
    /* Acento y acción (nombres históricos) */
    "--verde": acento, "--verde-txt": acentoTxt, "--verde-osc": principal, "--verde-tinte": tinte, "--bosque": principalHover,
    "--btn-txt": txtPrincipal,
    /* Barra lateral */
    ...barra,
    /* El toast va siempre con los tonos de la barra: su fondo no puede ser
       `--bosque`, porque en los temas oscuros la acción primaria es un tono
       claro y el texto se perdería encima. */
    "--toast-bg": barra["--barra-a"], "--toast-txt": barra["--barra-txt"],
    /* Atmósfera, foco y sombras, derivados del acento */
    "--halo-a": rgba(acentoBase, oscuro ? 0.16 : 0.1),
    "--halo-b": rgba(PALETA.blush.hex, oscuro ? 0.1 : 0.07),
    "--foco": rgba(acento, 0.32), "--foco-fuerte": rgba(acento, 0.38),
    "--sombra-btn": rgba(principal, 0.38), "--sombra-btn-hover": rgba(principal, 0.48),
    "--velo": rgba(PALETA.onix.hex, oscuro ? 0.7 : 0.55),
    /* Semánticos */
    "--rojo": sem.rojo, "--rojo-bg": sem["rojo-bg"],
    "--ambar": sem.ambar, "--ambar-bg": sem["ambar-bg"],
    "--ok": sem.ok, "--ok-bg": sem["ok-bg"],
    "--azul": sem.azul, "--azul-bg": sem["azul-bg"],
    "--morado": sem.morado, "--morado-bg": sem["morado-bg"],
    "--ocupado": sem.ocupado, "--ocupado-bg": sem["ocupado-bg"],
    "--rojo-bg-hover": mezclar(sem.rojo, sem["rojo-bg"], 0.14),
    "--morado-vivo": oscuro ? mezclar("#FFFFFF", sem.morado, 0.18) : mezclar("#FFFFFF", sem.morado, 0.22),
    "--morado-halo": rgba(sem.morado, 0.5),
    /* Tokens escritos a mano para este lienzo, si los tiene (ver Alabastro).
       Los que dependen de una pieza que el estudio acaba de fijar a mano se
       descartan: si el acento ya no es Madera Miel, el tinte de clase afinado
       en miel desentona, y la barra elegida trae su propia tinta. */
    ...tokensAfinados(L.tokens, acentoPropio, !esAuto(opciones.barra)),
  };
}

/** Quita de los tokens afinados a mano los que una elección del estudio invalida. */
function tokensAfinados(tokens, acentoPropio, barraPropia) {
  if (!tokens) return {};
  const out = { ...tokens };
  if (acentoPropio) delete out["--verde-tinte"];
  if (barraPropia) { delete out["--barra-txt"]; delete out["--toast-bg"]; delete out["--toast-txt"]; }
  return out;
}

/** La superficie del tema que está puesto ahora mismo, leída de :root. */
export function superficieActual() {
  if (typeof document === "undefined") return "#FFFFFF";
  const v = getComputedStyle(document.documentElement).getPropertyValue("--blanco").trim();
  return v || "#FFFFFF";
}

/**
 * Par legible (tinta + fondo) para el color libre de un instructor.
 *
 * El color lo elige el admin y puede ser cualquiera, así que no se puede
 * garantizar de antemano: aquí se le construye un fondo tenue sobre la
 * superficie del tema y se le oscurece o aclara la tinta hasta 4.5:1. Sin
 * esto, un color pensado para fondo claro queda ilegible al cambiar a un
 * tema oscuro (un #8F6338 sobre tarjeta ciruela se quedaba en 2.2:1).
 */
export function parInstructor(hex, superficie = superficieActual()) {
  const fondo = mezclar(hex, superficie, esOscuro(superficie) ? 0.22 : 0.12);
  return { color: asegurarContraste(hex, fondo, 4.5), background: fondo };
}

/**
 * Tinta legible para las iniciales de un avatar, derivada de su propio fondo.
 *
 * EL FONDO DEL AVATAR NO ES UN TOKEN DEL TEMA, así que las 84 combinaciones de
 * `prueba:temas` no lo tocaban: sale de `colorDeNombre()`, que lo reparte por
 * el nombre, o de `clientes.color`, que se captura a mano. Por eso el blanco
 * escrito en `.avatar` se quedaba en 3.54:1 sobre #8b8880 —uno de los siete—
 * sin que nada lo avisara. Se elige la tinta del manual que más contraste dé,
 * que es la misma decisión que `derivarTema` toma para las superficies, y si
 * un color capturado a mano no alcanza, se ahonda con `asegurarContraste`.
 *
 * Va en el estilo en línea del componente, no en el CSS, y eso es a propósito:
 * `.credencial-persona span` pisaba el `color:#fff` de `.avatar` por tener un
 * selector más específico y dejaba las iniciales de la credencial entre 1.11:1
 * y 3.00:1. Desde el atributo, ninguna regla de descendiente las alcanza.
 */
export function tintaAvatar(fondo) {
  const ala = PALETA.alabastro.hex, onix = PALETA.onix.hex;
  // Cuál de las dos tintas del manual gana decide también hacia dónde ahondar:
  // adivinarlo del fondo mandaría la tinta oscura hacia el blanco en los tonos
  // medios, que es donde el margen ya era más estrecho.
  const clara = contraste(ala, fondo) >= contraste(onix, fondo);
  return asegurarContraste(clara ? ala : onix, fondo, 4.5, clara ? "#FFFFFF" : "#000000");
}

/** Escribe el tema en :root. Sin argumento, vuelve al lienzo por defecto. */
export function aplicarTema(idLienzo, opciones = {}) {
  const vars = derivarTema(idLienzo, opciones);
  const raiz = document.documentElement;
  for (const [k, v] of Object.entries(vars)) raiz.style.setProperty(k, v);
  raiz.dataset.lienzo = lienzoPorId(idLienzo).id;
  raiz.dataset.barra = barraEsClara(opciones) ? "clara" : "oscura";
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", vars["--barra-a"]);
}
