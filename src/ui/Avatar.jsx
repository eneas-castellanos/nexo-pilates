import { colorDeNombre, iniciales } from "../utiles.js";
import { urlDe } from "../datos/archivos.js";
import { tintaAvatar } from "../datos/tema.js";

export default function Avatar({ persona, px = 32 }) {
  const nombre = (persona && persona.nombre) || "?";
  const url = persona && urlDe(persona.foto_path);
  if (url) return <span className="avatar" style={{ width: px, height: px, backgroundImage: `url('${url}')`, backgroundSize: "cover", backgroundPosition: "center" }} />;
  const col = (persona && persona.color) || colorDeNombre(nombre);
  return <span className="avatar" style={{ width: px, height: px, fontSize: Math.round(px * 0.36), background: col, color: tintaAvatar(col) }}>{iniciales(nombre)}</span>;
}
