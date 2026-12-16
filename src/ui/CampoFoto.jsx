import { reducirFoto, urlDe } from "../datos/archivos.js";
import { useToast } from "./Toast.jsx";
import Icono from "./Icono.jsx";

/** Selector de foto de perfil (se reduce a 160 px). `valor` = foto_path, `onChange(path|null)`. */
export default function CampoFoto({ valor, onChange }) {
  const toast = useToast();
  const url = urlDe(valor);
  async function elegir(e) {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    try { onChange(await reducirFoto(f)); } catch { toast("No se pudo leer la imagen"); }
  }
  return (
    <div><div className="label-grupo">Foto (opcional)</div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {url && <img src={url} alt="" style={{ width: 48, height: 48, borderRadius: "50%", objectFit: "cover" }} />}
        <input type="file" accept="image/*" aria-label="Elegir una foto" style={{ flex: 1 }} onChange={elegir} />
        {url && <button aria-label="Quitar la foto" type="button" className="btn mini ghost" onClick={() => { onChange(null); toast("Foto eliminada — se usará el avatar de iniciales"); }}><Icono n="cerrar" t={15} /></button>}
      </div></div>
  );
}
