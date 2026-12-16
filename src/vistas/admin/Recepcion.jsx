import { useState, useRef, useEffect, useCallback } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import Avatar from "../../ui/Avatar.jsx";
import { crearLector, puedeEscanear } from "../../lectorqr.js";
import { hm, horaDe } from "../../utiles.js";
import Icono from "../../ui/Icono.jsx";
import Banderas from "../../ui/Banderas.jsx";

/* Dos segundos y medio de resultado en pantalla antes de volver a escanear:
   lo suficiente para que la alumna lo lea y para no registrar dos veces. */
const PAUSA = 2500;

/** Por qué no se puede escanear, dicho en una frase que sirva a quien está en el mostrador. */
function diagnosticoCamara() {
  if (!window.isSecureContext) return "El navegador solo deja usar la cámara en sitios seguros (https) o en localhost.";
  if (!puedeEscanear()) return "Este navegador no da acceso a la cámara.";
  return "";
}

export default function Recepcion() {
  const t = useAlmacen();
  const ejecutar = useAccion();
  const [resultado, setResultado] = useState(null);   // { ok, texto, persona }
  const [escaneando, setEscaneando] = useState(false);
  const [aviso, setAviso] = useState("");
  const [codigo, setCodigo] = useState("");
  const [filtro, setFiltro] = useState("");
  const video = useRef(null);
  const ocupado = useRef(false);
  const ultimo = useRef({ valor: "", ts: 0 });

  const impedimento = diagnosticoCamara();
  const llegadas = q.llegadasDeHoy(t);
  const yaLlegaron = llegadas.filter(x => x.r.llegada_ts);
  const faltantes = llegadas.filter(x => !x.r.llegada_ts);
  const visibles = faltantes.filter(x => !filtro.trim() || x.persona.nombre.toLowerCase().includes(filtro.trim().toLowerCase()));

  const registrar = useCallback(async (valor, via) => {
    ocupado.current = true;
    const r = await api.checkInCredencial(valor, via);
    setResultado({ ok: r.ok, texto: r.ok ? r.mensaje : r.error, persona: r.cliente || null });
    setTimeout(() => { setResultado(null); ocupado.current = false; }, PAUSA);
    return r;
  }, []);

  /* Lectura de la cámara. El bucle vive aquí dentro para que al apagar el
     escaneo se detenga de verdad y la luz de la cámara se apague. */
  useEffect(() => {
    if (!escaneando) return;
    // Se guardan en variables del efecto, no en refs: la limpieza tiene que
    // apagar *esta* cámara, no la que haya en el ref cuando le toque correr.
    let vivo = true, timer = null, lector = null, flujo = null;
    const pantalla = video.current;
    (async () => {
      try {
        lector = await crearLector();
        if (!vivo) return;
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (!vivo) { stream.getTracks().forEach(p => p.stop()); return; }
        flujo = stream;
        if (pantalla) { pantalla.srcObject = stream; await pantalla.play(); }
      } catch (e) {
        if (!lector) setAviso("No se pudo preparar el lector de códigos. Revisa la conexión o registra la llegada por código.");
        else setAviso(e && e.name === "NotAllowedError" ? "No se dio permiso para usar la cámara." : "No se pudo abrir la cámara: " + (e && e.message));
        setEscaneando(false);
        return;
      }
      const mirar = async () => {
        if (!vivo) return;
        try {
          if (!ocupado.current && pantalla && pantalla.readyState >= 2) {
            const v = await lector.leer(pantalla);
            const ahora = Date.now();
            if (v && !(v === ultimo.current.valor && ahora - ultimo.current.ts < PAUSA * 2)) {
              ultimo.current = { valor: v, ts: ahora };
              await registrar(v, "qr");
            }
          }
        } catch { /* un cuadro ilegible no es un error: se intenta con el siguiente */ }
        if (vivo) timer = setTimeout(mirar, 200);
      };
      mirar();
    })();
    return () => {
      vivo = false;
      if (timer) clearTimeout(timer);
      if (flujo) flujo.getTracks().forEach(p => p.stop());
      if (pantalla) pantalla.srcObject = null;
    };
  }, [escaneando, registrar]);

  async function porCodigo(e) {
    e.preventDefault();
    if (!codigo.trim()) return;
    await registrar(codigo.trim(), "codigo");
    setCodigo("");
  }

  return (
    <section>
      <h1 className="page-title">Recepción · llegadas de hoy</h1>
      <p className="page-sub">Escanea la credencial de la alumna o regístrala a mano. La hora queda guardada tal cual.</p>

      <div className="recepcion">
        {/* ---- Columna de escaneo ---- */}
        <div className="card recepcion-escaner">
          <h2 className="seccion-titulo">Escanear credencial</h2>

          {resultado && (
            <div className={"recepcion-resultado " + (resultado.ok ? "bien" : "mal")}>
              {resultado.persona && <Avatar persona={resultado.persona} px={56} />}
              <b><Icono n={resultado.ok ? "palomita" : "cerrar"} t={16} /> {resultado.texto}</b>
            </div>
          )}

          {!resultado && (impedimento
            ? <p className="recepcion-nota"><Icono n="camara" /> {impedimento}<br />Usa el código de la alumna o márcala en la lista: la llegada queda igual, con su hora.</p>
            : <div className="recepcion-video">
                <video ref={video} playsInline muted style={{ display: escaneando ? "block" : "none" }} />
                {!escaneando && <p className="recepcion-nota">La cámara está apagada.</p>}
              </div>
          )}

          {!impedimento && (
            <button className={"btn" + (escaneando ? " sec" : "")} onClick={() => { setAviso(""); setEscaneando(v => !v); }}>
              {escaneando ? "Apagar la cámara" : "Encender la cámara"}
            </button>
          )}
          {aviso && <p className="recepcion-nota alerta">{aviso}</p>}

          <form className="recepcion-codigo" onSubmit={porCodigo}>
            <label htmlFor="cod">O teclea el código de la credencial</label>
            <div className="fila">
              <input id="cod" value={codigo} onChange={e => setCodigo(e.target.value)} placeholder="Por ejemplo 1001" autoComplete="off" />
              <button className="btn" type="submit">Registrar</button>
            </div>
          </form>
        </div>

        {/* ---- Columna de la lista ---- */}
        <div className="card">
          <h2 className="seccion-titulo">Por llegar · {faltantes.length}</h2>
          {faltantes.length > 3 && (
            <input className="recepcion-filtro" aria-label="Buscar a quien llega, por nombre" value={filtro} onChange={e => setFiltro(e.target.value)} placeholder="Buscar por nombre…" autoComplete="off" />
          )}
          {!faltantes.length && <p className="vacio">No queda nadie por llegar hoy.</p>}
          {visibles.map(({ r, c, persona }) => (
            <div className="lista-fila" key={r.id}>
              <Avatar persona={persona} px={34} />
              <div className="txt">
                <b>{persona.nombre}<Banderas reserva={r} clase={c} /></b>
                <span>{hm(c.hora)} · {q.nombreTipo(t, c)}{r.lugar ? " · lugar " + r.lugar : ""}{r.cliente_id ? "" : " · invitado"}</span>
              </div>
              <button className="btn mini" onClick={() => ejecutar(api.checkInReserva, r.id, "manual")}>Llegó</button>
            </div>
          ))}

          {yaLlegaron.length > 0 && <>
            <h2 className="seccion-titulo" style={{ marginTop: 18 }}>Ya llegaron · {yaLlegaron.length}</h2>
            {yaLlegaron.map(({ r, c, persona }) => (
              <div className="lista-fila" key={r.id}>
                <Avatar persona={persona} px={34} />
                <div className="txt">
                  <b>{persona.nombre}</b>
                  <span>{hm(c.hora)} · llegó {horaDe(r.llegada_ts)}{r.llegada_via === "qr" ? " · QR" : r.llegada_via === "codigo" ? " · código" : " · a mano"}</span>
                </div>
                <button className="btn mini sec" onClick={() => ejecutar(api.deshacerLlegada, r.id)}>Deshacer</button>
              </div>
            ))}
          </>}
        </div>
      </div>
    </section>
  );
}
