/* Comprueba cómo se arma una invitación.
 *
 *   npm run prueba:invitaciones
 *
 * Lo que se prueba aquí es el número, y es lo que importa: un teléfono mal
 * normalizado no da error, abre una conversación **con otra persona** y le
 * manda la llave de una cuenta ajena. Por eso `telWhatsapp` devuelve null en
 * vez de adivinar, y por eso estos casos incluyen los formatos reales en que
 * la gente dicta su número.
 */
import { telWhatsapp, hayWhatsapp, correoValido, mensajeInvitacion, enlaceWhatsapp } from "../src/datos/invitaciones.js";

let fallos = 0;
const prueba = (nombre, cond) => {
  if (cond) return;
  fallos++;
  console.log(`   ✗ ${nombre}`);
};

// Cómo dicta la gente su número
const numeros = [
  ["55 1234 5678", "525512345678", "diez dígitos: se le antepone 52"],
  ["(777) 123-45-67", "527771234567", "con paréntesis y guiones"],
  ["+52 1 55 1234 5678", "525512345678", "el 1 de celular, que WhatsApp ya no usa"],
  ["525512345678", "525512345678", "ya venía completo"],
  ["+1 415 555 0123", "14155550123", "otro país: se respeta"],
];
for (const [dado, esperado, caso] of numeros) prueba(caso, telWhatsapp(dado) === esperado);

// Lo que NO se puede mandar
for (const malo of ["", null, undefined, "12345", "no tengo", "55-12"]) {
  prueba(`rechaza ${JSON.stringify(malo)} en vez de adivinar`, telWhatsapp(malo) === null && !hayWhatsapp(malo));
}

// Correos
for (const bueno of ["ana@nexo.mx", "a.b+c@sub.dominio.com"]) prueba(`acepta ${bueno}`, correoValido(bueno));
for (const malo of ["", "ana@", "@nexo.mx", "ana nexo.mx", "ana@nexo"]) prueba(`rechaza ${JSON.stringify(malo)}`, !correoValido(malo));

// El mensaje
const m = mensajeInvitacion({ nombre: "Ana Torres", rol: "alumno", enlace: "https://x.mx/abc" });
prueba("saluda por el primer nombre", m.startsWith("Ana, "));
prueba("lleva el enlace", m.includes("https://x.mx/abc"));
prueba("avisa que caduca", /caduca en 24 horas/.test(m));
prueba("el enlace va en su propio renglón", m.split("\n").includes("https://x.mx/abc"));
prueba("sin nombre no dice 'undefined'", !mensajeInvitacion({ rol: "admin", enlace: "x" }).includes("undefined"));

// El enlace de WhatsApp
const url = enlaceWhatsapp("55 1234 5678", "hola mundo & más");
prueba("arma wa.me con el número limpio", url.startsWith("https://wa.me/525512345678?text="));
prueba("escapa el texto", url.includes("hola%20mundo%20%26%20m%C3%A1s"));
prueba("sin número no hay enlace", enlaceWhatsapp("no tengo", "x") === null);

if (fallos) { console.log(`\n${fallos} comprobaciones fallaron.`); process.exit(1); }
console.log(`Las invitaciones pasan todas las comprobaciones (${numeros.length} formatos de número reconocidos).`);
