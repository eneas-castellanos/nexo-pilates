/* Usuarios y accesos — el reparto de módulos (Eneas, 13-dic-2026).
 *
 * Aquí el super admin decide qué ve cada quien. Tres cosas que esta pantalla
 * dice en voz alta porque son fáciles de olvidar:
 *
 * 1. **Esto decide qué se pinta, no qué se puede pedir.** La seguridad de
 *    verdad está en la RLS de Postgres, probada en `04-pruebas-rls.sql`.
 *    Quitarle Reportes a alguien le quita el botón, y hay que quitárselo
 *    también en las políticas si el dato no debe ser suyo.
 * 2. **Beta invierte la regla.** Un módulo normal lo ve todo el mundo salvo a
 *    quien se le quite; uno en beta no lo ve nadie salvo a quien se le dé.
 * 3. **El super admin no se edita a sí mismo**, para que el estudio no pueda
 *    quedarse sin quien reparta los accesos.
 */
import { useState } from "react";
import { useAlmacen } from "../../datos/almacen.js";
import { useSesion } from "../../auth/sesion.jsx";
import * as q from "../../datos/consultas.js";
import * as api from "../../datos/api.js";
import { useAccion } from "../../ui/useAccion.js";
import { etiquetaModulo, TITULOS, MODULOS } from "../../datos/modulos.js";
import { Seccion } from "../../ui/Indice.jsx";
import Beta from "../../ui/Beta.jsx";
import Icono from "../../ui/Icono.jsx";
import ModalInvitar from "../../ui/ModalInvitar.jsx";
import { useModal } from "../../ui/Modal.jsx";

const GRUPO_DE = Object.fromEntries(MODULOS.map(m => [m.clave, m.grupo || "general"]));
const TITULO_GRUPO = { ...TITULOS, general: "Siempre a la vista" };
const ORDEN = ["general", "personas", "estudio", "ventas", "finanzas", "sistema"];

export default function Usuarios() {
  const t = useAlmacen();
  const { sesion } = useSesion();
  const { abrir } = useModal();
  const personas = q.perfilesDeAcceso(t);
  const [quien, setQuien] = useState(() => (personas.find(p => !p.es_super) || personas[0] || {}).id || null);

  if (!sesion || !sesion.es_super) {
    return (<>
      <h1 className="page-title">Usuarios y accesos</h1>
      <div className="card"><div className="vacio">
        Esta pantalla es del super administrador: es quien reparte qué ve cada quien.
      </div></div>
    </>);
  }

  const elegida = personas.find(p => p.id === quien) || null;

  return (<>
    <h1 className="page-title">Usuarios y accesos</h1>
    <div className="page-sub">Quién entra a la aplicación y qué módulos ve cada uno.</div>
    <div className="beta-fila"><Beta /></div>

    <div className="card">
      <Seccion ico="candado">Quién entra</Seccion>
      <p className="pol-guia">
        Las cuentas se crean por invitación: le llega un enlace —por WhatsApp o por correo— y
        ella pone su propia contraseña. Aquí no se teclean contraseñas de nadie.
        A los <b>instructores</b> se les invita desde <i>Profesores</i> y a las <b>alumnas</b> desde su ficha,
        para que el correo y el teléfono salgan de ahí y no de la memoria.
      </p>
      <div className="toolbar"><div className="esp" />
        <button className="btn" onClick={() => abrir(<ModalInvitar persona={{ rol: "admin", nombre: "", email: "", telefono: "" }} />)}>
          + Invitar a administración
        </button>
      </div>
      <table className="tabla-apilada">
        <thead><tr><th>Quién</th><th>Entra como</th><th>Módulos</th><th /></tr></thead>
        <tbody>
          {personas.map(p => (
            <tr key={p.id} style={p.id === quien ? { background: "var(--arena)" } : undefined}>
              <td><b>{p.nombre}</b> {p.es_super && <span className="chip ok">Super admin</span>}</td>
              <td data-col="Entra como"><span className="chip gris">{p.rol}</span></td>
              <td data-col="Módulos">{p.es_super ? "todos" : p.quitados ? `${p.quitados} oculto${p.quitados > 1 ? "s" : ""}` : "los de siempre"}</td>
              <td className="acciones">
                {!p.es_super && <button className="btn mini sec" onClick={() => setQuien(p.id)}>Ver accesos</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    <Pendientes />
    {elegida && !elegida.es_super && <Accesos perfil={elegida} />}
    <Betas />
  </>);
}

/* A quién se invitó y todavía no entra.
 *
 * Un enlace de invitación caduca, así que esta lista es la que permite volver
 * a mandarlo a tiempo; y si un correo quedó mal escrito, aquí se nota antes de
 * que alguien pregunte por qué no puede entrar. Las aceptadas desaparecen
 * solas: la base las marca cuando la persona confirma su correo. */
function Pendientes() {
  const t = useAlmacen(); const { abrir } = useModal();
  const lista = q.invitacionesPendientes(t);
  if (!lista.length) return null;
  const COMO = { admin: "Administración", instructor: "Instructor", alumno: "Alumna", kiosko: "Kiosko" };
  return (
    <div className="card">
      <Seccion ico="reloj">Invitaciones sin usar</Seccion>
      <p className="pol-guia">Ya se les preparó el acceso y todavía no entran. El enlace caduca: si pasó un día, vale la pena mandarlo otra vez.</p>
      <table className="tabla-apilada">
        <thead><tr><th>Quién</th><th>Entra como</th><th>Se mandó</th><th>Lo invitó</th><th /></tr></thead>
        <tbody>
          {lista.map(i => (
            <tr key={i.id}>
              <td><b>{i.nombre}</b><div style={{ color: "var(--gris)", fontSize: 12.5 }}>{i.email}</div></td>
              <td data-col="Entra como"><span className="chip gris">{COMO[i.rol] || i.rol}</span></td>
              <td data-col="Se mandó">{i.enviada_via ? <span className="chip ok">por {i.enviada_via}</span> : <span className="chip ambar">todavía no</span>}</td>
              <td data-col="Lo invitó" style={{ fontSize: 12.5 }}>{i.quienInvito}</td>
              <td className="acciones">
                <button className="btn mini sec" onClick={() => abrir(<ModalInvitar persona={{ rol: i.rol, nombre: i.nombre, email: i.email, telefono: i.telefono, cliente_id: i.cliente_id, profesor_id: i.profesor_id }} />)}>Mandar otra vez</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Accesos({ perfil }) {
  const t = useAlmacen(); const ejecutar = useAccion();
  const filas = q.accesosDe(t, perfil.id);
  const porGrupo = ORDEN.map(g => ({ g, items: filas.filter(f => GRUPO_DE[f.clave] === g) })).filter(x => x.items.length);

  return (
    <div className="card">
      <Seccion ico="ojo">Qué ve {perfil.nombre}</Seccion>
      <p className="pol-guia">
        Quitar un módulo le quita el renglón del menú. <b>No le quita el dato</b>: eso se
        hace en las políticas de la base, y se prueba. Un módulo en <i>beta</i> no lo ve
        nadie salvo a quien se lo des aquí.
      </p>
      {porGrupo.map(({ g, items }) => (
        <div key={g} style={{ marginBottom: 14 }}>
          <div className="pol-sub">{TITULO_GRUPO[g]}</div>
          {items.map(f => (
            <div className="pol-ren" key={f.clave}>
              <label className="chk-linea">
                <input type="checkbox" checked={f.ve} onChange={e => ejecutar(api.verModulo, perfil.id, f.clave, e.target.checked)} />
                <span className="pol-txt">
                  <b>{etiquetaModulo(f.clave)}</b>{f.en_beta && <> <span className="chip ambar">beta</span></>}
                  <span className="pol-nota"> {f.nota}</span>
                </span>
              </label>
              {f.ve && (
                <label className="chk-linea" style={{ paddingLeft: 26 }}>
                  <input type="checkbox" checked={f.edita} onChange={e => ejecutar(api.editarModulo, perfil.id, f.clave, e.target.checked)} />
                  <span className="pol-txt" style={{ color: "var(--gris)" }}>puede modificar, no solo consultar</span>
                </label>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function Betas() {
  const t = useAlmacen(); const ejecutar = useAccion();
  const mods = (t.modulos || []).filter(m => m.clave !== "usuarios").slice().sort((a, b) => (b.en_beta - a.en_beta) || a.clave.localeCompare(b.clave));
  const enBeta = mods.filter(m => m.en_beta);

  return (
    <div className="card">
      <Seccion ico="destello">Lo que está en beta</Seccion>
      <p className="pol-guia">
        Marca aquí lo que acabas de estrenar. <b>Cambia quién lo ve</b>: deja de verlo todo
        el mundo y pasa a verlo solo quien tú elijas arriba, uno por uno. Al quitar la marca
        vuelve a verse como cualquier otro módulo.
      </p>
      {!enBeta.length && <p className="pol-nota" style={{ marginBottom: 10 }}>Hoy no hay nada en beta: todos los módulos se ven como siempre.</p>}
      <div className="grid grid-2">
        {mods.map(m => (
          <label className="chk-linea" key={m.clave}>
            <input type="checkbox" checked={!!m.en_beta} onChange={e => ejecutar(api.moduloBeta, m.clave, e.target.checked)} />
            <span className="pol-txt">{etiquetaModulo(m.clave)}{m.en_beta && <> <Icono n="destello" t={14} /></>}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
