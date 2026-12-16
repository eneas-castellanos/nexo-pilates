import { createContext, useContext, useState, useRef, useCallback } from "react";

const Ctx = createContext(() => {});

export function ProveedorToast({ children }) {
  const [msg, setMsg] = useState("");
  const [ver, setVer] = useState(false);
  const timer = useRef(null);
  const toast = useCallback(m => {
    setMsg(m); setVer(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setVer(false), 2500);
  }, []);
  return (
    <Ctx.Provider value={toast}>
      {children}
      {/* DOS ELEMENTOS PARA UN SOLO AVISO, A PROPÓSITO.
          El toast es el ÚNICO acuse de cada mutación de la app —reservaste, se canceló,
          no te alcanzan los créditos— y no se anunciaba: quien no ve la pantalla
          apretaba «Reservar» y no se enteraba de nada.
          El de arriba es el que se ve, y se marca `aria-hidden` para que no se lea dos
          veces. El de abajo no se ve y es el que habla. Van separados porque el visible
          se desvanece en 300ms y tiene que conservar su texto mientras tanto, mientras
          que la región viva debe quedar VACÍA al terminar: si no, el texto se queda ahí
          y quien navegue después se topa con el acuse de hace diez minutos.
          `polite` y no `assertive` porque aquí hasta los errores son del tipo «no te
          alcanzan los créditos»: hay que decirlos, no interrumpir a media frase. */}
      <div className={"toast" + (ver ? " ver" : "")} aria-hidden="true">{msg}</div>
      <div className="sr-solo" role="status" aria-live="polite">{ver ? msg : ""}</div>
    </Ctx.Provider>
  );
}
export function useToast() { return useContext(Ctx); }
