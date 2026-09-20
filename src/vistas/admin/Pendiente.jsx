const TITULOS = { clientes: "Alumnos", invitados: "Invitados", profesores: "Profesores", catalogoClases: "Catálogo de clases", paquetes: "Paquetes de clases", salas: "Salas", avisos: "Avisos", pos: "Punto de venta", productos: "Productos", cupones: "Cupones", pagos: "Pagos", egresos: "Egresos", reportes: "Reportes", ajustes: "Respaldo" };

/** Vista aún no portada del monolito de Fase 2 (referencia/nexo-pilates.html). */
export default function Pendiente({ vista }) {
  return (
    <>
      <div className="page-title">{TITULOS[vista] || vista}</div>
      <div className="page-sub">Esta vista se está portando desde la versión anterior</div>
      <div className="card"><div className="vacio">🚧 En construcción — Fase 3, Etapa 6 (vistas por rol)</div></div>
    </>
  );
}
