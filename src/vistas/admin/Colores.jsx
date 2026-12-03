import { useState, useEffect } from "react";
import { almacen, useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import {
  LIENZOS, LIENZO_POR_DEFECTO, TONOS, esAuto,
  derivarTema, aplicarTema, lienzoPorId, barraEsClara,
} from "../../datos/tema.js";
import Icono from "../../ui/Icono.jsx";

/* Módulo de colores del escritorio.
 *
 * Tres decisiones, de la que más pesa a la que menos: el **lienzo** (el fondo
 * de la aplicación, del que se deriva casi todo), el **tono de la barra
 * lateral** —que es como se elige si la barra se quiere clara u oscura— y el
 * **acento**. Las dos últimas traen «automática», que es la derivación de
 * siempre: mientras estén así, la combinación es la de toda la vida.
 *
 * Lo que se elige es siempre un tono del manual `IDENTIDAD NEXO`; no hay
 * selector de color libre a propósito. El contraste de cada combinación se
 * calcula en `src/datos/tema.js` y lo verifica `npm run prueba:temas`.
 */

/** Muestrario de un lienzo: el fondo, una tarjeta encima, el acento y el botón. */
function Muestra({ v }) {
  return (
    <div style={{ background: v["--crema"], borderRadius: 10, padding: 9, display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ background: v["--blanco"], border: `1px solid ${v["--linea"]}`, borderRadius: 7, padding: "7px 8px", display: "flex", flexDirection: "column", gap: 5 }}>
        <div style={{ height: 3, width: 26, borderRadius: 2, background: v["--verde"] }} />
        <div style={{ height: 7, width: "72%", borderRadius: 3, background: v["--tinta"] }} />
        <div style={{ height: 5, width: "48%", borderRadius: 3, background: v["--gris"] }} />
      </div>
      <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
        <div style={{ background: v["--verde-osc"], color: v["--btn-txt"], borderRadius: 20, fontSize: 8.5, fontWeight: 700, padding: "3px 9px" }}>Cobrar</div>
        {["--rojo", "--ambar", "--ok"].map(k => (
          <div key={k} style={{ width: 11, height: 11, borderRadius: "50%", background: v[k + "-bg"], border: `1.5px solid ${v[k]}` }} />
        ))}
      </div>
    </div>
  );
}

/** Muestrario de una barra lateral: el degradado, tres renglones de menú y el activo. */
function MuestraBarra({ v }) {
  const renglon = (ancho, activo) => (
    <div style={{
      display: "flex", alignItems: "center", gap: 4, borderRadius: 4, padding: "3px 4px",
      background: activo ? v["--barra-activo"] : "transparent",
    }}>
      {activo && <span style={{ width: 2, height: 9, borderRadius: 2, background: v["--barra-marca"], flexShrink: 0 }} />}
      <span style={{ height: 4, width: ancho, borderRadius: 2, background: v["--barra-txt"], opacity: activo ? 1 : 0.6 }} />
    </div>
  );
  return (
    <div style={{
      background: `linear-gradient(170deg, ${v["--barra-a"]} 0%, ${v["--barra-b"]} 100%)`,
      border: `1px solid ${v["--barra-borde"]}`,
      borderRadius: 10, padding: "9px 7px", display: "flex", flexDirection: "column", gap: 3, minHeight: 74,
    }}>
      <div style={{ height: 7, width: 30, borderRadius: 2, background: v["--barra-txt"], margin: "0 auto 6px" }} />
      {renglon("68%", true)}
      {renglon("54%", false)}
      {renglon("60%", false)}
    </div>
  );
}

/** Botón de opción: un muestrario arriba y el nombre del tono abajo. */
function Opcion({ activo, onClick, tono, nombre, que, children }) {
  return (
    // El nombre accesible se escribe a mano: lo que el botón contiene son
    // muestrarios de color, que no dicen nada a un lector de pantalla.
    <button type="button" onClick={onClick} aria-pressed={activo} aria-label={que + ": " + nombre}
      style={{
        border: `1.5px solid ${activo ? "var(--verde)" : "var(--linea)"}`,
        boxShadow: activo ? "0 0 0 3px var(--foco)" : "none",
        borderRadius: 12, padding: 8, background: "var(--blanco)",
        textAlign: "left", display: "flex", flexDirection: "column", gap: 7, transition: "all .15s",
      }}>
      {children}
      <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 600, color: "var(--tinta)" }}>
        <span style={{
          width: 11, height: 11, borderRadius: "50%", flexShrink: 0,
          background: tono || "transparent",
          border: tono ? "1px solid var(--linea-fuerte)" : "1px dashed var(--linea-fuerte)",
        }} />
        {nombre}
      </span>
    </button>
  );
}

const rejilla = { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(132px,1fr))", gap: 10 };

/** Una ficha de color con su nombre y su hex, para la tira de «qué se derivó». */
function Ficha({ nombre, hex }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11.5, color: "var(--gris)" }}>
      <span style={{ width: 16, height: 16, borderRadius: 5, background: hex, border: "1px solid var(--linea-fuerte)", flexShrink: 0 }} />
      <span><b style={{ color: "var(--tinta)", fontWeight: 600 }}>{nombre}</b> {String(hex).toUpperCase()}</span>
    </div>
  );
}

/** Lo guardado en `config`, normalizado: los nulos se leen como «automático». */
const guardadosDe = t => {
  const c = q.colores(t);
  return { lienzo: lienzoPorId(c.lienzo || LIENZO_POR_DEFECTO).id, acento: c.acento || "auto", barra: c.barra || "auto" };
};

export default function Colores() {
  const t = useAlmacen();
  const ejecutar = useAccion();
  // `base` es lo que está guardado ahora mismo, no una foto del primer render:
  // después de guardar se pone al día solo y los botones de deshacer se van.
  const base = guardadosDe(t);

  const [lienzo, setLienzo] = useState(base.lienzo);
  const [acento, setAcento] = useState(base.acento);
  const [barra, setBarra] = useState(base.barra);

  const opciones = { acento, barra };
  // Vista previa en vivo: la pantalla que se está mirando ES la vista previa.
  useEffect(() => { aplicarTema(lienzo, { acento, barra }); }, [lienzo, acento, barra]);
  /* Al salir de la pantalla se repinta lo que esté guardado en ese momento. Si
     se guardó, es lo mismo que ya se ve; si no, deshace la vista previa. Se lee
     del almacén y no de una variable capturada, que al desmontar estaría vieja. */
  useEffect(() => () => {
    const g = guardadosDe(almacen.get());
    aplicarTema(g.lienzo, { acento: g.acento, barra: g.barra });
  }, []);

  const v = derivarTema(lienzo, opciones);
  const L = lienzoPorId(lienzo);
  const clara = barraEsClara(opciones);
  const porDefecto = lienzo === LIENZO_POR_DEFECTO && esAuto(acento) && esAuto(barra);
  const sinCambios = lienzo === base.lienzo && acento === base.acento && barra === base.barra;

  const guardar = () => ejecutar(api.guardarColores, { tema: lienzo, acento, barra });
  function deshacer() { setLienzo(base.lienzo); setAcento(base.acento); setBarra(base.barra); }
  function deSiempre() { setLienzo(LIENZO_POR_DEFECTO); setAcento("auto"); setBarra("auto"); }

  return (<>
    <div className="page-title">Colores</div>
    <div className="page-sub">
      Los colores de toda la aplicación, incluidos los portales y el kiosko. Se elige entre los
      seis tonos del manual de marca; el resto de la combinación se calcula sola y con el
      contraste comprobado, así que ninguna elección puede dejar un texto ilegible.
      Lo que elijas se ve aquí mismo mientras eliges, y no se guarda hasta que lo guardas.
    </div>

    <div className="card">
      <div className="seccion-titulo"><Icono n="colores" /> Lienzo</div>
      <p style={{ marginBottom: 14, fontSize: 14, color: "var(--gris)", lineHeight: 1.5 }}>
        El fondo de la aplicación. Es la decisión que más pesa: de él salen las tarjetas, la tinta,
        los grises, las líneas y los colores de estado.
      </p>
      <div style={rejilla}>
        {LIENZOS.map(l => (
          <Opcion key={l.id} activo={l.id === lienzo} onClick={() => setLienzo(l.id)} tono={l.tono} nombre={l.nombre} que="Lienzo">
            <Muestra v={derivarTema(l.id, opciones)} />
          </Opcion>
        ))}
      </div>
      <p style={{ marginTop: 13, fontSize: 13, color: "var(--gris)", lineHeight: 1.5 }}>{L.descripcion}</p>
    </div>

    <div className="card">
      <div className="seccion-titulo"><Icono n="menu" /> Barra lateral</div>
      <p style={{ marginBottom: 14, fontSize: 14, color: "var(--gris)", lineHeight: 1.5 }}>
        Aquí se decide si la barra se ve <b>oscura o clara</b>: elige el tono y el resto va detrás.
        Sobre una barra clara, el texto pasa a tinta oscura y el logotipo cambia a su versión
        oscura, como pide el manual de marca. <b>Automática</b> es la de siempre: un tono hondo,
        más oscuro que el lienzo.
      </p>
      <div style={rejilla}>
        <Opcion activo={esAuto(barra)} onClick={() => setBarra("auto")} nombre="Automática" que="Barra lateral">
          <MuestraBarra v={derivarTema(lienzo, { acento, barra: "auto" })} />
        </Opcion>
        {TONOS.map(x => (
          <Opcion key={x.id} activo={barra === x.id} onClick={() => setBarra(x.id)} tono={x.hex} nombre={x.nombre} que="Barra lateral">
            <MuestraBarra v={derivarTema(lienzo, { acento, barra: x.id })} />
          </Opcion>
        ))}
      </div>
      <p style={{ marginTop: 13, fontSize: 13, color: "var(--gris)", lineHeight: 1.5 }}>
        {clara
          ? "La barra quedó clara, así que el logotipo va en su versión oscura y la pleca del menú toma el acento."
          : "La barra quedó oscura, con el logotipo en blanco."}{" "}
        Un tono que no pueda cargar texto legible se ahonda o se aclara solo hasta que lo cargue —
        Madera Miel pleno, por ejemplo, se queda en 3.4:1 con texto encima—, así que el tono que
        ves en el muestrario puede no ser el hex exacto del manual.
      </p>
    </div>

    <div className="card">
      <div className="seccion-titulo"><Icono n="editar" /> Acento</div>
      <p style={{ marginBottom: 14, fontSize: 14, color: "var(--gris)", lineHeight: 1.5 }}>
        El color de los detalles: el filete del título de sección, el borde de la clase en la
        agenda, el anillo del campo enfocado y el halo del fondo. No es el color de los botones
        —esos van con la acción principal del lienzo— ni el de los estados, que son señal y no
        marca. <b>Automático</b> usa el que el lienzo trae afinado.
      </p>
      <div style={rejilla}>
        <Opcion activo={esAuto(acento)} onClick={() => setAcento("auto")} nombre="Automático" que="Acento">
          <Muestra v={derivarTema(lienzo, { acento: "auto", barra })} />
        </Opcion>
        {TONOS.map(x => (
          <Opcion key={x.id} activo={acento === x.id} onClick={() => setAcento(x.id)} tono={x.hex} nombre={x.nombre} que="Acento">
            <Muestra v={derivarTema(lienzo, { acento: x.id, barra })} />
          </Opcion>
        ))}
      </div>
    </div>

    <div className="card">
      <div className="seccion-titulo"><Icono n="ojo" /> Lo que se derivó</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: "9px 16px" }}>
        <Ficha nombre="Lienzo" hex={v["--crema"]} />
        <Ficha nombre="Tarjeta" hex={v["--blanco"]} />
        <Ficha nombre="Tinta" hex={v["--tinta"]} />
        <Ficha nombre="Texto 2.º" hex={v["--gris"]} />
        <Ficha nombre="Acento" hex={v["--verde"]} />
        <Ficha nombre="Botón" hex={v["--verde-osc"]} />
        <Ficha nombre="Barra" hex={v["--barra-a"]} />
        <Ficha nombre="Texto de la barra" hex={v["--barra-txt"]} />
      </div>
    </div>

    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginBottom: 26 }}>
      <button className="btn" onClick={guardar} disabled={sinCambios}>Guardar colores</button>
      {!sinCambios && <button className="btn sec" onClick={deshacer}>Deshacer</button>}
      {!porDefecto && <button className="btn ghost" onClick={deSiempre}>Volver a los de siempre</button>}
      {sinCambios && <span style={{ fontSize: 13, color: "var(--gris)" }}>No hay cambios por guardar.</span>}
    </div>
  </>);
}
