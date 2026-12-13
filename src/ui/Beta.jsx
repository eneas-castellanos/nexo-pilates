/* Distintivo «beta».
 *
 * Regla de Eneas (13-dic-2026, al abrir el periodo de pruebas integrales con
 * los socios): todo lo nuevo que entre a la app va marcado, para que quien la
 * esté probando sepa de un vistazo qué es reciente y dónde mirar con lupa.
 *
 * Es un recuadro, no una píldora: así no se confunde con los `.chip` de estado
 * —rojo, ámbar, verde, azul—, que dicen cómo va algo, no desde cuándo existe.
 * El color sale de los tokens del tema (`--ambar` sobre `--ambar-bg`), que es
 * un par ya comprobado por `npm run prueba:temas` en los seis temas.
 *
 * Se quita cuando la función deja de ser nueva. Eso lo decide Eneas, no el
 * código: no hay fecha de caducidad automática, porque «nuevo» es respecto de
 * lo que los socios ya vieron, y eso no lo sabe la app.
 */
export default function Beta({ titulo = "Función nueva, en pruebas" }) {
  return <span className="beta" title={titulo}>beta</span>;
}
