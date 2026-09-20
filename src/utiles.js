// Utilidades compartidas (portadas del monolito de Fase 2)
export const DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
export const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
export const METODOS = ["Efectivo", "Transferencia", "T. Débito", "T. Crédito", "AMEX"];
export const AV_COLORES = ["#171717", "#3d3d3d", "#5a5751", "#6d6a63", "#8b8880", "#4a4a4a", "#2b2b2b"];

export function fechaStr(d) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
export function hoyStr() { return fechaStr(new Date()); }
export function deStr(s) { const [a, m, d] = s.split("-").map(Number); return new Date(a, m - 1, d); }
export function sumarDias(s, n) { return fechaStr(new Date(deStr(s).getTime() + n * 864e5)); }
export function fmtFecha(s) { if (!s) return "—"; const d = deStr(s); return DIAS[d.getDay()] + " " + d.getDate() + " " + MESES[d.getMonth()].slice(0, 3).toLowerCase(); }
export function fmtDinero(n) { return "$" + (Number(n) || 0).toLocaleString("es-MX"); }
export function ahoraHM() { const n = new Date(); return String(n.getHours()).padStart(2, "0") + ":" + String(n.getMinutes()).padStart(2, "0"); }
export function horaDe(ts) { const d = new Date(ts); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
export function fmtTs(ts) { if (!ts) return "—"; const d = new Date(ts); return fmtFecha(fechaStr(d)) + " " + horaDe(ts); }
export function minutosDe(hora) { const [h, m] = (hora || "0:0").split(":").map(Number); return h * 60 + m; }
export function hm(hora) { return (hora || "").slice(0, 5); }

// Fecha-hora de una clase (fecha 'YYYY-MM-DD' + hora 'HH:MM')
export function claseDT(c) { const d = deStr(c.fecha); const [hh, mm] = hm(c.hora).split(":").map(Number); d.setHours(hh, mm, 0, 0); return d; }
export function minsPara(c) { return (claseDT(c) - Date.now()) / 60000; }
export function claseYaPaso(c) {
  return deStr(c.fecha).getTime() < new Date(new Date().toDateString()).getTime() || (c.fecha === hoyStr() && hm(c.hora) < ahoraHM());
}
export function esCumple(fechaNac) { return !!fechaNac && fechaNac.slice(5) === hoyStr().slice(5); }
export function primerNombre(n) { return (n || "").split(" ")[0]; }
export function soloDigitos(t) { return String(t || "").replace(/\D/g, ""); }
export function waLink(tel, texto) { return "https://wa.me/" + soloDigitos(tel) + "?text=" + encodeURIComponent(texto); }
export function colorDeNombre(nombre) { let h = 0; for (const ch of (nombre || "")) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return AV_COLORES[h % AV_COLORES.length]; }
export function iniciales(nombre) { return (nombre || "?").trim().split(/\s+/).slice(0, 2).map(p => p[0]).join("").toUpperCase(); }
export function uuid() { return crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 3 | 8)).toString(16); }); }
