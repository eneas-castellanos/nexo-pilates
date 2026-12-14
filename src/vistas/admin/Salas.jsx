import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { PlanoSala } from "./MapaSala.jsx";
import EditorAcomodo from "./EditorAcomodo.jsx";
import { useAccion } from "../../ui/useAccion.js";
import Icono from "../../ui/Icono.jsx";
import Beta from "../../ui/Beta.jsx";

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

  if (editando) return (<>
    <div className="page-title">{editando.acomodo ? "Editar acomodo" : "Nuevo acomodo"}</div>
    <div className="page-sub">{editando.sala.nombre}</div>
    <div className="card"><EditorAcomodo sala={editando.sala} acomodo={editando.acomodo} onCerrar={() => setEditando(null)} /></div>
  </>);

  return (<>
    <div className="page-title">Áreas del estudio</div>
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
              <PlanoSala sala={s} ancho={330} />
              <p className="area-nota">{(s.plano || {}).nota}</p>
            </div>
          );
        })}
      </div>
      <div className="leyenda" style={{ marginTop: 14 }}>
        <span className="chip ok">Lugar disponible</span>
        <span className="chip azul"><Icono n="instructor" /> Lugar del instructor — no cuenta en el aforo</span>
        <span className="chip gris">Aforo base del estudio: {total} alumnos</span>
      </div>
    </div>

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
          <table className="tabla">
            <thead><tr><th>Acomodo</th><th>Lugares</th><th>Clases que lo usan</th><th /></tr></thead>
            <tbody>
              {!lista.length && <tr><td colSpan={4} className="vacio">Todavía no hay acomodos</td></tr>}
              {lista.map(a => {
                const usos = t.clases.filter(c => c.acomodo_id === a.id && !c.cancelada).length;
                return (
                  <tr key={a.id}>
                    <td><b>{a.nombre}</b></td>
                    <td>{(a.posiciones || []).filter(p => !p.inst).length}</td>
                    <td>{usos || "—"}</td>
                    <td style={{ textAlign: "right" }}>
                      <button className="icon" title="Editar" onClick={() => setEditando({ sala: s, acomodo: a })}><Icono n="editar" /></button>
                      <button className="icon" title="Eliminar" onClick={() => confirm("¿Eliminar el acomodo " + a.nombre + "?") && ejecutar(api.eliminarAcomodo, a.id)}><Icono n="borrar" /></button>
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
