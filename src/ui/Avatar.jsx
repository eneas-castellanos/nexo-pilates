import { colorDeNombre, iniciales } from "../utiles.js";

export default function Avatar({ persona, px = 32 }) {
  const nombre = (persona && persona.nombre) || "?";
  if (persona && persona.foto_url) return <span className="avatar" style={{ width: px, height: px, backgroundImage: `url('${persona.foto_url}')`, backgroundSize: "cover", backgroundPosition: "center" }} />;
  const col = (persona && persona.color) || colorDeNombre(nombre);
  return <span className="avatar" style={{ width: px, height: px, fontSize: Math.round(px * 0.36), background: col }}>{iniciales(nombre)}</span>;
}
