import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import { PlanoSala } from "./MapaSala.jsx";
import Icono from "../../ui/Icono.jsx";

// Vista de consulta: el plano del estudio es una instalación fija (datos/estudio.js).
// Las camas del reformer están fijas al piso, así que aquí no se edita nada.
export default function Salas() {
  const t = useAlmacen();
  const total = t.salas.reduce((s, x) => s + q.lugaresDeSala(x), 0);
  return (<>
    <div className="page-title">Áreas del estudio</div>
    <div className="page-sub">El estudio es un rectángulo partido en dos: a la izquierda <b>Pilates Reformer</b>, con 10 camas fijas, 5 de cada lado del pasillo; a la derecha el <b>área funcional</b>, para 11 personas contando al instructor. Son instalaciones, no configuración: el acomodo no se cambia desde la app.</div>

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
        <span className="chip gris">Aforo del estudio: {total} alumnos</span>
      </div>
    </div>
  </>);
}
