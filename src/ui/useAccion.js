import { useCallback } from "react";
import { useToast } from "./Toast.jsx";

/** Ejecuta una función de la API y muestra su mensaje o su error. Devuelve el resultado. */
export function useAccion() {
  const toast = useToast();
  return useCallback(async (fn, ...args) => {
    const r = await fn(...args);
    if (!r) return r;
    if (r.ok) { if (r.mensaje) toast(r.mensaje); }
    else if (r.error && r.error.includes("\n")) alert(r.error);
    else if (r.error) toast(r.error);
    return r;
  }, [toast]);
}
