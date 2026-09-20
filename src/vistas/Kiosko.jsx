/** Vista alumnos (kiosko de recepción) — se porta de vCliente() en la Etapa 6. */
export default function Kiosko({ salir }) {
  return (
    <div className="login-wrap">
      <div className="hero-cliente"><img src="/logo.jpeg" alt="Nexo Pilates" /><div className="lema-c">Donde la tensión se convierte en placer</div></div>
      <div className="card" style={{ maxWidth: 640, margin: "0 auto" }}><div className="vacio">🚧 Vista de alumnos (kiosko) en construcción (Fase 3, Etapa 6)</div></div>
      <div className="pie-cliente"><button onClick={salir}>← Volver a administración</button></div>
    </div>
  );
}
