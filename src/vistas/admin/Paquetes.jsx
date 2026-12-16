import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import { useModal } from "../../ui/Modal.jsx";
import { fmtDinero, enPalabras } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";
import Beta from "../../ui/Beta.jsx";

export default function Paquetes() {
  const t = useAlmacen(); const ejecutar = useAccion(); const { abrir } = useModal();
  return (<>
    <h1 className="page-title">Catálogo de paquetes</h1><div className="page-sub">Define los paquetes que vendes en el estudio{q.usaCreditos(t) ? " · se venden en créditos, y cada tipo de clase cuesta los suyos (Catálogo de clases)" : ""}</div>
    <div className="toolbar"><div className="esp" /><button className="btn" onClick={() => abrir(<ModalPaquete />)}>+ Nuevo paquete</button></div>
    <div className="card"><table className="tabla-apilada"><thead><tr><th>Nombre</th><th>{q.usaCreditos(t) ? "Créditos" : "# Clases"}</th><th>Precio</th><th>Vigencia</th><th>Congelamiento</th><th>Reglas <Beta /></th><th></th></tr></thead><tbody>
      {t.paquetes.map(p => <tr key={p.id}><td><b>{p.nombre}</b></td><td data-col={q.usaCreditos(t) ? "Créditos" : "Clases"}>{p.clases >= 999 ? "Ilimitado" : p.clases}</td><td data-col="Precio">{fmtDinero(p.precio)}</td><td data-col="Vigencia">{p.vigencia_dias} días</td><td data-col="Congelamiento">{p.congelamiento_dias ? <><Icono n="congelar" t={13} /> {p.congelamiento_dias} día(s)</> : "—"}</td>
        {/* Un plan con cinco reglas y uno sin ninguna se veían idénticos aquí, y
            la única forma de saberlo era abrir cada uno. */}
        <td data-col="Reglas" style={{ fontSize: 12.5, color: "var(--gris)", maxWidth: 260 }}>{q.reglasDelPlan(t, p).join(" · ") || "sin restricciones"}</td>
        <td><div className="acciones"><button aria-label="Editar paquete" className="btn mini ghost" onClick={() => abrir(<ModalPaquete paqueteId={p.id} />)}><Icono n="editar" t={15} /></button><button aria-label="Eliminar paquete" className="btn mini ghost" onClick={() => { if (confirm("¿Eliminar este paquete del catálogo? Las ventas ya hechas no se afectan.")) ejecutar(api.borrarPaquete, p.id); }}><Icono n="borrar" t={15} /></button></div></td></tr>)}
    </tbody></table></div>
  </>);
}

function ModalPaquete({ paqueteId }) {
  const t = useAlmacen(); const ejecutar = useAccion(); const { cerrar } = useModal();
  const p = paqueteId ? t.paquetes.find(x => x.id === paqueteId) : null;
  const [d, setD] = useState({
    nombre: p?.nombre || "", clases: p?.clases ?? 8, tipo: p?.tipo || "paquete", precio: p?.precio ?? 0,
    vigencia_dias: p?.vigencia_dias ?? 30, congelamiento_dias: p?.congelamiento_dias ?? 0,
    // Las reglas del plan. Vacío = sin regla, en todas (ver `reglaNum` en api.js).
    tipos: paqueteId ? q.tiposDelPlan(t, paqueteId) : [],
    dias_anticipacion: p?.dias_anticipacion ?? "", max_dia: p?.max_dia ?? "",
    max_semana: p?.max_semana ?? "", max_activas: p?.max_activas ?? "",
    hora_desde: p?.hora_desde ? p.hora_desde.slice(0, 5) : "", hora_hasta: p?.hora_hasta ? p.hora_hasta.slice(0, 5) : "",
    dias_semana: p?.dias_semana || [],
    cancela_modo: p?.cancela_modo || "heredar", min_cancela: p?.min_cancela ?? "",
    inicio_modo: p?.inicio_modo || "compra", fecha_inicio_fija: p?.fecha_inicio_fija || "",
  });
  const [verReglas, setVerReglas] = useState(false);
  const s = (k, v) => setD(x => ({ ...x, [k]: v }));
  const alternar = (k, v) => setD(x => ({ ...x, [k]: x[k].includes(v) ? x[k].filter(y => y !== v) : [...x[k], v] }));
  const puestas = q.reglasDelPlan(t, { ...d, id: "(borrador)", dias_semana: d.dias_semana.length && d.dias_semana.length < 7 ? d.dias_semana : null,
    dias_anticipacion: d.dias_anticipacion === "" ? null : Number(d.dias_anticipacion),
    max_dia: d.max_dia === "" ? null : Number(d.max_dia), max_semana: d.max_semana === "" ? null : Number(d.max_semana),
    max_activas: d.max_activas === "" ? null : Number(d.max_activas) }).length + (d.tipos.length && d.tipos.length < t.tipos_clase.length ? 1 : 0);
  return (<>
    <h3>{p ? "Editar paquete" : "Nuevo paquete"}</h3>
    <div className="fila uno"><div><label htmlFor="paquet-nombre">Nombre</label><input id="paquet-nombre" value={d.nombre} placeholder="Paquete 8 clases" onChange={e => s("nombre", e.target.value)} /></div></div>
    <div className="fila"><div><label htmlFor="paquet-q-usacreditos-t-creditos-d">{q.usaCreditos(t) ? "Créditos del paquete" : "# de clases"} (999 = ilimitado)</label><input id="paquet-q-usacreditos-t-creditos-d" type="number" min={1} value={d.clases} onChange={e => s("clases", e.target.value)} /></div><div><label htmlFor="paquet-precio">Precio</label><input id="paquet-precio" type="number" min={0} value={d.precio} onChange={e => s("precio", e.target.value)} /></div></div>
    <div className="fila uno"><div><label htmlFor="paquet-que-clase-de-plan-es">Qué clase de plan es <Beta /></label>
      <select id="paquet-que-clase-de-plan-es" value={Number(d.clases) >= 999 ? "ilimitado" : d.tipo} disabled={Number(d.clases) >= 999} onChange={e => s("tipo", e.target.value)}>
        <option value="paquete">Paquete de clases — se acaba y se vuelve a comprar</option>
        <option value="ilimitado">Ilimitado — todas las que quiera mientras dure</option>
        <option value="suscripcion">Suscripción — se cobra cada mes</option>
        <option value="prueba">Clase de prueba — para quien viene a conocer</option>
      </select>
      <p style={{ fontSize: 12, color: "var(--gris)", marginTop: 5 }}>
        {Number(d.clases) >= 999
          ? "Con 999 o más créditos el plan es ilimitado, lo diga lo que diga este campo."
          : d.tipo === "suscripcion"
            ? "El cobro automático todavía no existe: esto le avisa a recepción que toca volver a cobrar."
            : "Sirve para medir: cuántas pruebas se vuelven alumnas, cuántos pasan de paquete a ilimitado."}
      </p>
    </div></div>
    <div className="fila"><div><label htmlFor="paquet-vigencia-dias">Vigencia (días)</label><input id="paquet-vigencia-dias" type="number" min={1} value={d.vigencia_dias} onChange={e => s("vigencia_dias", e.target.value)} /></div><div><label htmlFor="paquet-congelamiento-dias-permiti">Congelamiento (días permitidos)</label><input id="paquet-congelamiento-dias-permiti" type="number" min={0} value={d.congelamiento_dias} onChange={e => s("congelamiento_dias", e.target.value)} /></div></div>

    {/* Las reglas del plan van plegadas: la mayoría de los paquetes no tiene
        ninguna, y abrir siempre doce campos haría ver difícil lo que hoy son
        cinco. El contador dice cuántas hay sin tener que abrirlo. */}
    <div style={{ borderTop: "1px solid var(--linea)", marginTop: 14, paddingTop: 12 }}>
      <button type="button" className="btn mini ghost" onClick={() => setVerReglas(v => !v)} style={{ paddingLeft: 0 }}>
        <Icono n={verReglas ? "abajo" : "derecha"} t={14} /> <b>Reglas del plan</b> <Beta />
        <span style={{ color: "var(--gris)", fontWeight: 400 }}> · {puestas ? puestas + (puestas === 1 ? " puesta" : " puestas") : "ninguna, sirve para todo"}</span>
      </button>
      {verReglas && <div style={{ marginTop: 12 }}>
        <p style={{ fontSize: 12.5, color: "var(--gris)", lineHeight: 1.55, marginBottom: 12 }}>
          Todo vacío = <b>sin restricción</b>, que es como se comporta hoy. Cada campo que llenes empieza a
          aplicarse al reservar: el portal lo impide y dice por qué, y recepción puede pasarlo por encima avisando.
        </p>

        <div className="label-grupo" id="paq-grupo-tipos">Qué clases cubre</div>
        <div className="grid grid-2" role="group" aria-labelledby="paq-grupo-tipos" style={{ marginBottom: 4 }}>
          {t.tipos_clase.map(x => <label key={x.id} className="chk-linea">
            <input type="checkbox" checked={d.tipos.includes(x.id)} onChange={() => alternar("tipos", x.id)} />
            <span className="pol-txt">{x.nombre}<span className="pol-nota"> {(q.categoria(t, x.categoria_id) || {}).nombre}</span></span>
          </label>)}
        </div>
        <p style={{ fontSize: 12, color: "var(--gris)", marginBottom: 14 }}>
          Ninguna marcada = <b>las cubre todas</b>. Marcarlas todas es lo mismo y se guarda igual, para que el plan
          no se rompa el día que nazca un tipo de clase nuevo.
        </p>

        <div className="fila">
          <div><label htmlFor="paquet-reserva-con-cuantos-dias-d">Reserva con cuántos días de anticipación</label>
            <input id="paquet-reserva-con-cuantos-dias-d" type="number" min={1} placeholder="sin límite" value={d.dias_anticipacion} onChange={e => s("dias_anticipacion", e.target.value)} /></div>
          <div><label htmlFor="paquet-reservas-apartadas-a-la-ve">Reservas apartadas a la vez</label>
            <input id="paquet-reservas-apartadas-a-la-ve" type="number" min={1} placeholder="sin tope" value={d.max_activas} onChange={e => s("max_activas", e.target.value)} /></div>
        </div>
        <div className="fila">
          <div><label htmlFor="paquet-clases-por-dia">Clases por día</label><input id="paquet-clases-por-dia" type="number" min={1} placeholder="sin tope" value={d.max_dia} onChange={e => s("max_dia", e.target.value)} /></div>
          <div><label htmlFor="paquet-clases-por-semana">Clases por semana</label><input id="paquet-clases-por-semana" type="number" min={1} placeholder="sin tope" value={d.max_semana} onChange={e => s("max_semana", e.target.value)} /></div>
        </div>

        <div className="fila">
          <div><label htmlFor="paquet-desde-que-hora-sirve">Desde qué hora sirve</label><input id="paquet-desde-que-hora-sirve" type="time" value={d.hora_desde} onChange={e => s("hora_desde", e.target.value)} /></div>
          <div><label htmlFor="paquet-hasta-que-hora">Hasta qué hora</label><input id="paquet-hasta-que-hora" type="time" value={d.hora_hasta} onChange={e => s("hora_hasta", e.target.value)} /></div>
        </div>
        <div className="label-grupo" id="paq-grupo-dias">Qué días sirve</div>
        <div role="group" aria-labelledby="paq-grupo-dias" style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
          {[1, 2, 3, 4, 5, 6, 7].map(n => <button type="button" key={n}
            className={"btn mini " + (d.dias_semana.includes(n) ? "" : "ghost")}
            onClick={() => alternar("dias_semana", n)}>{q.DIAS_SEMANA[n].slice(0, 3)}</button>)}
        </div>
        <p style={{ fontSize: 12, color: "var(--gris)", marginBottom: 14 }}>
          Ninguno o los siete = <b>todos los días</b>. Con horas y días se arma el paquete de horario valle:
          más barato, y solo a las horas muertas.
        </p>

        <div className="fila">
          <div><label htmlFor="paquet-plazo-de-cancelacion">Plazo de cancelación</label>
            <select id="paquet-plazo-de-cancelacion" value={d.cancela_modo} onChange={e => s("cancela_modo", e.target.value)}>
              <option value="heredar">El del estudio ({q.config(t).min_cancela > 0 ? enPalabras(parseInt(q.config(t).min_cancela)) : "no devuelve"})</option>
              <option value="libre">Sin plazo — siempre se devuelve la clase</option>
              <option value="propio">Propio de este plan…</option>
            </select></div>
          {d.cancela_modo === "propio" && <div><label htmlFor="paquet-minutos-antes-de-la-clase">Minutos antes de la clase</label>
            <input id="paquet-minutos-antes-de-la-clase" type="number" min={0} value={d.min_cancela} onChange={e => s("min_cancela", e.target.value)} /></div>}
        </div>

        <div className="fila">
          <div><label htmlFor="paquet-cuando-arranca-la-vigencia">Cuándo arranca la vigencia</label>
            <select id="paquet-cuando-arranca-la-vigencia" value={d.inicio_modo} onChange={e => s("inicio_modo", e.target.value)}>
              <option value="compra">El día que se vende — y quien cobra puede cambiarlo</option>
              <option value="uso">Con la primera reserva</option>
              <option value="fija">Una fecha fija, igual para todos…</option>
            </select></div>
          {d.inicio_modo === "fija" && <div><label htmlFor="paquet-esa-fecha">Esa fecha</label>
            <input id="paquet-esa-fecha" type="date" value={d.fecha_inicio_fija} onChange={e => s("fecha_inicio_fija", e.target.value)} /></div>}
        </div>
        {d.inicio_modo === "fija" && <p style={{ fontSize: 12, color: "var(--gris)", marginBottom: 6 }}>
          La fecha fija <b>manda sobre lo que se elija al vender</b>: es la única de las tres que trata de todos
          juntos —el reto de enero empieza el día 4, y quien empiece el 9 no está en el mismo reto—.
        </p>}
      </div>}
    </div>

    <div className="pie"><button className="btn sec" onClick={cerrar}>Cancelar</button><button className="btn" onClick={async () => { const r = await ejecutar(api.guardarPaquete, paqueteId || null, d); if (r.ok) cerrar(); }}>Guardar</button></div>
  </>);
}
