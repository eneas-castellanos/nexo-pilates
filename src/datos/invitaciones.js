/* Invitar a alguien al sistema.
 *
 * Una invitación es un enlace de un solo uso que deja a la persona poner su
 * contraseña. **Es la llave de la cuenta**: quien lo abra entra. Por eso aquí
 * no se inventa ni se adivina un destinatario —el número y el correo salen de
 * su ficha, y quien invita los ve antes de mandar— y por eso el mensaje dice
 * que caduca.
 *
 * El envío es **asistido** (decisión de Eneas, 13-dic-2026): la app arma el
 * mensaje y abre WhatsApp con el número puesto, y quien está en recepción
 * aprieta enviar desde el teléfono del estudio. Sin cuenta de Meta Business,
 * sin plantillas que aprobar y sin costo por mensaje. El día que se quiera
 * automático, lo único que cambia es quién aprieta enviar: el mensaje y el
 * enlace se arman aquí igual.
 *
 * Este archivo es puro —no toca la red ni el almacén— para que se pueda
 * probar sin navegador: `npm run prueba:invitaciones`.
 */

/** Código de país que se asume cuando el teléfono viene sin él. */
export const LADA_MX = "52";

/**
 * El número como lo quiere WhatsApp: solo dígitos, con código de país.
 *
 * Los teléfonos del estudio están capturados como los dicta la gente —«55 1234
 * 5678», «(777) 123-45-67», «+52 1 55…»—, así que hay que limpiarlos. El «1»
 * que México usaba después del 52 para celulares **se quita**: WhatsApp dejó
 * de necesitarlo en 2020 y con él el enlace falla.
 *
 * Devuelve null si lo que queda no puede ser un número mexicano, en vez de
 * armar un enlace que abriría una conversación con quien sabe quién.
 */
export function telWhatsapp(tel) {
  const d = String(tel || "").replace(/\D/g, "");
  if (!d) return null;
  if (d.length === 10) return LADA_MX + d;                    // 5512345678
  if (d.length === 12 && d.startsWith(LADA_MX)) return d;     // 525512345678
  if (d.length === 13 && d.startsWith(LADA_MX + "1")) return LADA_MX + d.slice(3); // 52 1 55…
  if (d.length >= 11 && d.length <= 15) return d;             // otro país, tal cual
  return null;
}

/** ¿Se puede mandar WhatsApp a este teléfono? */
export const hayWhatsapp = tel => !!telWhatsapp(tel);

/** Un correo que al menos tiene forma de correo. No prueba que exista. */
export function correoValido(email) {
  const e = String(email || "").trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
}

const SALUDO = {
  admin: "te damos acceso a la administración de Nexo Pilates",
  instructor: "te damos acceso a Nexo Pilates para pasar lista y ver tus clases",
  alumno: "ya puedes reservar tus clases desde tu celular",
  kiosko: "acceso de la tableta del mostrador",
};

/**
 * El texto que lee quien recibe la invitación.
 *
 * Corto a propósito: un mensaje largo en WhatsApp se lee a medias y el enlace
 * queda abajo. Nombre, para qué es, el enlace, y que caduca.
 */
export function mensajeInvitacion({ nombre, rol, enlace, horas = 24, estudio = "Nexo Pilates" }) {
  const quien = nombre ? primerNombre(nombre) : "Hola";
  const para = SALUDO[rol] || "te damos acceso a " + estudio;
  return [
    `${quien}, ${para}.`,
    "",
    "Entra aquí para poner tu contraseña:",
    enlace,
    "",
    `El enlace sirve una sola vez y caduca en ${horas} horas. Si se vence, pídenos otro.`,
  ].join("\n");
}

const primerNombre = n => String(n).trim().split(/\s+/)[0];

/**
 * El enlace que abre WhatsApp con el mensaje escrito.
 *
 * `wa.me` es el enlace oficial de WhatsApp y funciona igual en el celular y en
 * WhatsApp Web, así que sirve lo mismo en la tableta del mostrador que en el
 * teléfono de quien atiende.
 */
export function enlaceWhatsapp(tel, texto) {
  const num = telWhatsapp(tel);
  if (!num) return null;
  return `https://wa.me/${num}?text=${encodeURIComponent(texto)}`;
}

/** El cuerpo del correo, para quien prefiera mandarlo por ahí. */
export function correoInvitacion({ nombre, rol, enlace, horas = 24 }) {
  return {
    asunto: "Tu acceso a Nexo Pilates",
    cuerpo: mensajeInvitacion({ nombre, rol, enlace, horas }),
  };
}
