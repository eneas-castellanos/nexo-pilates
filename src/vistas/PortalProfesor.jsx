import { useSesion } from "../auth/sesion.jsx";
import { useAlmacen } from "../datos/almacen.js";
import * as q from "../datos/consultas.js";
import { parInstructor } from "../datos/tema.js";
import * as api from "../datos/api.js";
import { useAccion } from "../ui/useAccion.js";
import { useModal } from "../ui/Modal.jsx";
import Avatar from "../ui/Avatar.jsx";
import { HeroPortal } from "../ui/CardsEstudio.jsx";
import { hoyStr, fmtFecha, esCumple, claseYaPaso, hm, primerNombre } from "../utiles.js";
import Icono from "../ui/Icono.jsx";
import Banderas from "../ui/Banderas.jsx";
import Beta from "../ui/Beta.jsx";

const CHIPS = { prereg: <span className="chip azul">Pre-registro</span>, reservada: <span className="chip ok">Confirmada</span>, asistio: <span className="chip ok">Asistió</span>, falta: <span className="chip rojo">Faltó</span> };

/** Portal del instructor: sus clases, check-in y pase de lista. Ve nombre, lugar y bandera de salud; nunca el expediente clínico. */
export default function PortalProfesor() {
  const { sesion, salir } = useSesion();
  const t = useAlmacen();
  const ejecutar = useAccion();
  const { abrir } = useModal();
  const p = q.profesor(t, sesion.profesor_id);
  if (!p) return <div className="login-wrap"><div className="card vacio">Tu cuenta no está vinculada a un instructor. Pregunta en recepción.<div style={{ marginTop: 10 }}><button className="btn sec" onClick={salir}>Salir</button></div></div></div>;
  const hoy = hoyStr(), cfg = q.config(t), col = p.color || "#8F6338";
  const todas = q.clasesDeProfesor(t, p.id).filter(c => !c.cancelada);
  const mias = todas.filter(c => !claseYaPaso(c)).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)).slice(0, 20);
  const hoyMias = todas.filter(c => c.fecha === hoy);
  const mesClases = todas.filter(c => c.fecha.slice(0, 7) === hoy.slice(0, 7) && claseYaPaso(c)).length;
  // Pase de lista de clases de hoy y de días pasados recientes
  const paraLista = todas.filter(c => c.fecha <= hoy && claseYaPaso(c)).sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora)).slice(0, 6);
  // Lo que puede ver de lo suyo: el promedio del mes y cuántas lo forman.
  // Sale de la VISTA `mis_calificaciones`, no de la tabla: contra Postgres la
  // RLS le deja la tabla vacía al instructor, y esto diría «nadie ha
  // calificado» para siempre. En el sandbox las dos darían lo mismo, que es
  // justo por lo que el error no se vería aquí.
  const cal = q.misCalificaciones(t, p.id, hoy.slice(0, 7));

  return (
    <>
      <HeroPortal />
      <div className="card" style={{ display: "flex", alignItems: "center", gap: 14 }}><Avatar persona={p} px={56} />
        <div style={{ flex: 1 }}><h1 className="saludo">Hola, {p.nombre}{esCumple(p.fecha_nac) && <> <Icono n="cumple" t={16} /></>}</h1>
          <div style={{ color: "var(--gris)", fontSize: "var(--t-meta)" }}>Instructor · {q.especialidadesDe(t, p).join(", ")} · Código: <b>{p.codigo || "—"}</b></div></div>
        <button className="btn sec mini" onClick={salir}>Salir</button></div>
      <div className="grid grid-4" style={{ marginBottom: 16 }}>
        <div className="stat"><div className="num">{hoyMias.length}</div><div className="lbl">Clases hoy</div></div>
        <div className="stat"><div className="num">{mias.length}</div><div className="lbl">Próximas clases</div></div>
        <div className="stat ok"><div className="num">{mesClases}</div><div className="lbl">Impartidas este mes</div></div>
        {/* Su promedio, SIN nombres y sin comentarios — Bloque B 14.
            Es la diferencia entre «¿cómo voy?» y «¿quién me puso dos?», y solo
            la primera mejora la clase siguiente. Con menos de tres, quién la
            escribió se adivina, así que no se enseña el número: el mismo
            umbral que la vista `mis_calificaciones` le impone en la base.

            Por eso tampoco puede decir «nadie ha calificado» ni cuántas
            faltan: debajo del umbral la vista no le entrega NINGÚN renglón, así
            que el instructor no sabe —ni debe saber— si lleva cero o dos. Decía
            «nadie ha calificado» con dos escritas, que es afirmarle algo falso
            sobre su propio trabajo. Dice por qué no hay número, que sí es
            cierto en los dos casos. */}
        <div className={"stat" + (cal.suficientes && cal.promedio >= 4 ? " ok" : "")}>
          <div className="num">{cal.suficientes ? cal.promedio : "—"}</div>
          <div className="lbl">Cómo estuvieron tus clases <Beta />
            {cal.suficientes
              ? <span style={{ display: "block", color: "var(--gris)" }}>{cal.cuantas} este mes</span>
              : <span style={{ display: "block", color: "var(--gris)" }}>
                  se enseña a partir de tres</span>}</div></div>
      </div>
      <div className="card"><h2 className="seccion-titulo"><Icono n="agenda" /> Mis clases</h2>
        <p style={{ fontSize: "var(--t-chico)", color: "var(--gris)", marginBottom: 10 }}>Recuerda registrar tu llegada al menos {cfg.min_instructor} minutos antes para validar tu clase.</p>
        {!mias.length && <div className="vacio">No tienes clases programadas</div>}
        {mias.map(c => <FilaClase key={c.id} c={c} t={t} col={col} ejecutar={ejecutar} onLista={() => abrir(<ListaAlumnos claseId={c.id} />)} hoy={hoy} />)}
      </div>
      {paraLista.length > 0 && <div className="card"><h2 className="seccion-titulo"><Icono n="reloj" /> Pasar lista (clases recientes) <Beta /></h2>
        {paraLista.map(c => <FilaClase key={c.id} c={c} t={t} col={col} ejecutar={ejecutar} onLista={() => abrir(<ListaAlumnos claseId={c.id} />)} hoy={hoy} pasada />)}
      </div>}
    </>
  );
}

function FilaClase({ c, t, col, ejecutar, onLista, hoy, pasada }) {
  const res = q.activos(t, c.id), esp = q.esperaDe(t, c.id).length, ei = q.estadoInstructor(t, c);
  const chip = c.instructor_checkin ? (ei === "ok" ? <span className="chip ok">Validada</span> : <span className="chip ambar">Check-in tardío</span>)
    : (ei === "alerta" ? <span className="chip rojo"><Icono n="alerta" /> Registra tu llegada</span> : <span className="chip gris">Check-in pendiente</span>);
  const porMarcar = pasada && res.filter(r => r.estado === "prereg" || r.estado === "reservada").length;
  return (
    <div className="alerta-item"><div className="alerta-ico" style={{ ...parInstructor(col), fontWeight: 800, fontSize: "var(--t-meta)" }}>{hm(c.hora)}</div>
      <div className="txt"><b>{q.nombreTipo(t, c)} · {c.fecha === hoy ? "Hoy" : fmtFecha(c.fecha)}</b><span>{res.length}/{c.capacidad} alumnos{esp ? " · " + esp + " en espera" : ""}{porMarcar ? " · " + porMarcar + " por marcar" : ""}</span></div>
      {pasada ? (porMarcar ? <span className="chip ambar"><Icono n="reloj" /> Pasar lista</span> : <span className="chip ok">Lista completa</span>) : chip}
      {/* EN UNA CLASE QUE YA PASÓ, LA LLEGADA SE CALLABA. La fila cambiaba al
          pase de lista y el estado del check-in desaparecía, así que una clase
          sin validar se veía igual que una validada. Se dice solo cuando hay
          algo que atender: lo normal no necesita un chip. */}
      {pasada && !c.instructor_checkin && <span className="chip ambar">Sin check-in</span>}
      {pasada && c.instructor_checkin && ei === "tarde" && <span className="chip ambar">Check-in tardío</span>}
      {/* EL CHECK-IN TARDÍO, hasta el final del día de la clase.
          Antes pedía `!pasada`, o sea que solo se podía registrar la llegada
          ANTES de que la clase empezara. A quien se le olvidaba no le quedaba
          más que llamar a administración, que es justo la llamada que la Fase 3
          venía a quitar. Se permite el mismo día porque la llegada sí fue hoy,
          aunque se teclee después; no otro día, porque entonces el check-in
          dejaría de ser constancia de haber estado y sería un trámite que se
          palomea a toro pasado. `api.checkInInstructor` ya lo marca fuera de
          límite y `estadoInstructor` lo lee como «tarde», sin cambiarles nada. */}
      {!c.instructor_checkin && c.fecha === hoy && <button className="btn mini" onClick={() => ejecutar(api.checkInInstructor, c.id)}>Registrar llegada</button>}
      <button className="btn mini sec" onClick={onLista}>Ver alumnos</button></div>
  );
}

/**
 * La lista de una clase, como contenido de modal.
 *
 * ANTES SE MONTABA AL PIE DEL PORTAL y nada la traía a la pantalla: en un
 * teléfono de 844 px de alto aparecía en y=2,540 con el desplazamiento en 0,
 * así que la instructora tocaba «Ver alumnos» y no pasaba nada visible.
 *
 * Recibe `claseId` y lee el almacén ella misma —la convención de los modales
 * del repo— porque `abrir()` guarda un elemento ya creado: si recibiera la
 * clase y la tabla como props, se quedaría con la copia del momento en que se
 * abrió y marcar asistencia no movería la pantalla.
 */
function ListaAlumnos({ claseId }) {
  const t = useAlmacen();
  const ejecutar = useAccion();
  const { cerrar } = useModal();
  const c = t.clases.find(x => x.id === claseId);
  if (!c) return <><h2 className="seccion-titulo">Clase no encontrada</h2><div className="pie"><button className="btn sec" onClick={cerrar}>Cerrar</button></div></>;
  const res = q.activos(t, c.id);
  return (
    <><h2 className="seccion-titulo"><Icono n="alumnos" /> {q.nombreTipo(t, c)} — {fmtFecha(c.fecha)} {hm(c.hora)}</h2>
      {!res.length && <div className="vacio">Nadie ha apartado lugar en esta clase todavía.</div>}
      {res.map(r => {
        const per = q.personaDeReserva(t, r); if (!per) return null;
        const inv = r.invitado_id ? per : null, anf = inv ? q.cliente(t, inv.alumno_id) : null;
        return (<div className="alerta-item" key={r.id}><Avatar persona={per} px={34} />
          <div className="txt" style={{ marginLeft: 8 }}><b>{per.nombre}{esCumple(per.fecha_nac) && <> <Icono n="cumple" t={14} /></>}{inv && <> <span className="chip azul"><Icono n="invitados" /> Inv. de {anf ? primerNombre(anf.nombre) : "—"}</span></>}</b>
            <span>{r.lugar ? "Lugar " + r.lugar : ""}{per.telefono ? (r.lugar ? " · " : "") + per.telefono : ""}</span>
            <span><Banderas reserva={r} clase={c} soloSalud /></span></div>
          {CHIPS[r.estado]}
          <div className="acciones">{r.estado !== "asistio" && <button className="btn mini" onClick={() => ejecutar(api.marcar, r.id, "asistio")}>Asistió</button>}
            {r.estado !== "falta" && <button className="btn mini peligro" onClick={() => ejecutar(api.marcar, r.id, "falta")}>Faltó</button>}</div></div>);
      })}
      <div className="pie"><button className="btn sec" onClick={cerrar}>Cerrar</button></div>
    </>
  );
}
