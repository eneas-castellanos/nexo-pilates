import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { PlanoSala } from "./MapaSala.jsx";
import EditorAcomodo from "./EditorAcomodo.jsx";
import { useAccion } from "../../ui/useAccion.js";
import Icono from "../../ui/Icono.jsx";
import Beta from "../../ui/Beta.jsx";
import { fmtFecha } from "../../utiles.js";

/* El plano del estudio.
 *
 * Las dos áreas no se tratan igual, y la diferencia es física: las camas del
 * reformer están atornilladas al piso, así que ese plano es un hecho y aquí
 * solo se consulta. El área funcional no tiene nada fijo, y lo que cabe
 * depende de la clase —en una de baile nadie se acuesta y caben más personas
 * de pie que tapetes en el suelo—, así que su acomodo se edita y cada clase
 * puede usar el suyo.
 */
export default function Salas() {
  const t = useAlmacen();
  const ejecutar = useAccion();
  const [editando, setEditando] = useState(null);   // { sala, acomodo|null }
  const total = t.salas.reduce((s, x) => s + q.lugaresDeSala(x), 0);
  const caidos = t.salas.reduce((s, x) => s + q.bloqueosDe(t, x.id).length, 0);

  /* Tocar un lugar del plano lo saca de servicio, o lo regresa.
   *
   * Está aquí y no en una pantalla aparte porque es donde uno está mirando
   * cuando se entera: «se rompió el reformer 3» se dice señalando la cama. */
  function tocarLugar(sala, n) {
    const b = q.bloqueoDe(t, sala.id, n);
    if (b) {
      if (confirm(`¿El lugar ${n} de ${sala.nombre} ya volvió a servicio?\n\nFuera desde el ${b.desde} por ${b.motivo}${b.nota ? ": " + b.nota : ""}.`))
        ejecutar(api.liberarBloqueo, b.id);
      return;
    }
    const motivo = prompt(`¿Por qué sale de servicio el lugar ${n} de ${sala.nombre}?\n\nPor ejemplo: mantenimiento, resorte roto, correa vencida.`, "Mantenimiento");
    if (motivo === null) return;
    ejecutar(api.bloquearLugar, { sala_id: sala.id, lugar: n, motivo, nota: null });
  }

  if (editando) return (<>
    <h1 className="page-title">{editando.acomodo ? "Editar acomodo" : "Nuevo acomodo"}</h1>
    <div className="page-sub">{editando.sala.nombre}</div>
    <div className="card"><EditorAcomodo sala={editando.sala} acomodo={editando.acomodo} onCerrar={() => setEditando(null)} /></div>
  </>);

  return (<>
    <h1 className="page-title">Áreas del estudio</h1>
    <div className="page-sub">El estudio es un rectángulo partido en dos: a la izquierda <b>Pilates Reformer</b>, con 10 camas fijas al piso, 5 de cada lado del pasillo; a la derecha el <b>área funcional</b>, que no tiene nada fijo y por eso su acomodo se puede cambiar según la clase.</div>

    <div className="card">
      <div className="plano-estudio">
        {t.salas.map(s => {
          const programadas = t.clases.filter(c => c.sala_id === s.id && !c.cancelada).length;
          return (
            <div className="area" key={s.id}>
              <div className="area-cab">
                <b>{s.nombre}</b>
                <span>{q.lugaresDeSala(s)} {q.esReformer(s) ? "camas" : "estaciones"}{(s.posiciones || []).some(p => p.inst) ? " + instructor" : ""} · {(s.plano || {}).ancho} × {(s.plano || {}).alto} m · {programadas} clase(s) programadas</span>
              </div>
              <PlanoSala sala={s} ancho={330} onElegir={n => tocarLugar(s, n)} onCaido={n => tocarLugar(s, n)} />
              <p className="area-nota">{(s.plano || {}).nota}</p>
            </div>
          );
        })}
      </div>
      <div className="leyenda" style={{ marginTop: 14 }}>
        <span className="chip ok">Lugar disponible</span>
        <span className="chip azul"><Icono n="instructor" /> Lugar del instructor — no cuenta en el aforo</span>
        <span className="chip" style={{ color: "var(--rojo)", background: "var(--rojo-bg)" }}>Fuera de servicio</span>
        <span className="chip gris">Aforo base: {total} alumnos{caidos ? " · " + caidos + " fuera de servicio, quedan " + (total - caidos) : ""}</span>
      </div>
      <p className="area-nota" style={{ marginTop: 8 }}>
        <Beta /> Toca una cama o una estación del plano para <b>sacarla de servicio</b> cuando se descompone,
        y tócala otra vez cuando vuelva. Mientras esté caída nadie puede apartarla, ni desde recepción ni
        desde el portal, y no hace falta bajar la capacidad de cada clase a mano.
      </p>
    </div>

    {t.salas.map(s => {
      const hist = q.historialBloqueos(t, s.id);
      if (!hist.length) return null;
      return (
        <div className="card" key={"bl" + s.id}>
          <div className="beta-fila"><Beta /></div>
          <h3>Fuera de servicio · {s.nombre}</h3>
          <p className="page-sub" style={{ marginTop: 2 }}>
            Queda el registro de cuánto estuvo caído cada aparato, que es lo que sirve
            para decidir si uno se repara otra vez o se cambia.
          </p>
          <table className="tabla tabla-apilada">
            <thead><tr><th>Lugar</th><th>Motivo</th><th>Desde</th><th>Volvió</th><th></th></tr></thead>
            <tbody>
              {hist.map(b => (
                <tr key={b.id}>
                  {/* Las dos marcas juntas a propósito: manda el renglón (es de esa cama)
                      y además lleva etiqueta, porque apilado un «3» a secas no dice nada. */}
                  <td data-col="Lugar" data-titulo><b>{b.lugar}</b></td>
                  <td data-col="Motivo">{b.motivo}{b.nota ? <span style={{ color: "var(--gris)" }}> · {b.nota}</span> : null}</td>
                  <td data-col="Desde">{fmtFecha(b.desde)}</td>
                  <td data-col="Volvió">{b.liberado_en
                    ? <span className="chip ok">{fmtFecha(String(b.liberado_en).slice(0, 10))}</span>
                    : <span className="chip" style={{ color: "var(--rojo)", background: "var(--rojo-bg)" }}>sigue fuera</span>}</td>
                  <td className="col-acciones">
                    {!b.liberado_en && <button className="btn ghost" onClick={() => ejecutar(api.liberarBloqueo, b.id)}>Regresó a servicio</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    })}

    {t.salas.filter(q.esEditable).map(s => {
      const lista = q.acomodosDe(t, s.id);
      return (
        <div className="card" key={s.id}>
          <div className="beta-fila"><Beta /></div>
          <h3>Acomodos de {s.nombre}</h3>
          <p className="page-sub" style={{ marginTop: 2 }}>
            Cada clase puede usar un acomodo distinto. Para una de baile nadie se acuesta, así que caben
            más personas de pie que tapetes en el suelo: se arrastran los cuadros y se guarda con nombre.
            Una clase que no elija ninguno usa el acomodo de siempre.
          </p>
          <table className="tabla tabla-apilada">
            <thead><tr><th>Acomodo</th><th>Lugares</th><th>Clases que lo usan</th><th /></tr></thead>
            <tbody>
              {!lista.length && <tr><td colSpan={4} className="vacio">Todavía no hay acomodos. Un acomodo es cómo se reparten los lugares en el área funcional; crea uno para poder elegirlo desde el catálogo de clases.</td></tr>}
              {lista.map(a => {
                const usos = t.clases.filter(c => c.acomodo_id === a.id && !c.cancelada).length;
                return (
                  <tr key={a.id}>
                    <td><b>{a.nombre}</b></td>
                    <td data-col="Lugares">{(a.posiciones || []).filter(p => !p.inst).length}</td>
                    <td data-col="Clases que lo usan">{usos || "—"}</td>
                    <td className="col-acciones">
                      <button aria-label="Editar" className="icon" title="Editar" onClick={() => setEditando({ sala: s, acomodo: a })}><Icono n="editar" /></button>
                      <button aria-label="Eliminar" className="icon" title="Eliminar" onClick={() => confirm("¿Eliminar el acomodo " + a.nombre + "?") && ejecutar(api.eliminarAcomodo, a.id)}><Icono n="borrar" /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div style={{ marginTop: 12 }}>
            <button className="btn" onClick={() => setEditando({ sala: s, acomodo: null })}><Icono n="mas" t={14} /> Nuevo acomodo</button>
          </div>
        </div>
      );
    })}
  </>);
}
