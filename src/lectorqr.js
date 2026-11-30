// Lector de códigos QR para recepción. Dos motores, el mismo trato para quien usa la pantalla:
//
//  - `BarcodeDetector`, el lector del propio navegador. No pesa nada y lo hace
//    el sistema operativo, así que es el preferido. Hoy solo está en Chrome y Edge.
//  - `jsqr`, una biblioteca que decodifica por software, para Safari y Firefox.
//    Se descarga **solo cuando hace falta** (`import()` dinámico): el portal de
//    la alumna y el resto de la app no cargan sus ~30 KB sin usarlos.
//
// `crearLector()` elige el motor y devuelve un objeto con un solo método,
// `leer(video)`, que entrega el texto del QR o `null` si en ese cuadro no hay nada.

/** ¿Este navegador puede escanear? (la cámara se pide aparte). */
export function puedeEscanear() {
  return !!(globalThis.navigator && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
}

/* El lector del navegador. Puede existir el objeto y no saber de códigos QR
   (pasa en algunas versiones de Chrome en Linux), así que se le pregunta. */
async function lectorNavegador() {
  if (!("BarcodeDetector" in globalThis)) return null;
  try {
    const formatos = await window.BarcodeDetector.getSupportedFormats();
    if (!formatos.includes("qr_code")) return null;
  } catch { return null; }
  const detector = new window.BarcodeDetector({ formats: ["qr_code"] });
  return {
    motor: "navegador",
    async leer(video) {
      const codigos = await detector.detect(video);
      return codigos.length ? codigos[0].rawValue : null;
    },
  };
}

/* El lector por software. Recorre los píxeles del cuadro, así que primero se
   pasa el video a un lienzo. El ancho se limita a 640 px: a resolución completa
   un cuadro tarda más que el intervalo de escaneo y la cámara se ve a saltos. */
const ANCHO_MAXIMO = 640;

async function lectorJsqr() {
  const { default: jsQR } = await import("jsqr");
  const lienzo = document.createElement("canvas");
  const pincel = lienzo.getContext("2d", { willReadFrequently: true });
  return {
    motor: "jsqr",
    leer(video) {
      const an = video.videoWidth, al = video.videoHeight;
      if (!an || !al) return null;
      const escala = Math.min(1, ANCHO_MAXIMO / an);
      lienzo.width = Math.round(an * escala);
      lienzo.height = Math.round(al * escala);
      pincel.drawImage(video, 0, 0, lienzo.width, lienzo.height);
      const cuadro = pincel.getImageData(0, 0, lienzo.width, lienzo.height);
      // `dontInvert`: la credencial siempre es oscura sobre blanco, y buscar
      // también el negativo duplica el trabajo por cada cuadro.
      const r = jsQR(cuadro.data, cuadro.width, cuadro.height, { inversionAttempts: "dontInvert" });
      return r && r.data ? r.data : null;
    },
  };
}

/**
 * Prepara el lector: el del navegador si sabe leer QR, si no el de software.
 * Lanza si ninguno se puede armar (por ejemplo, sin red para traer `jsqr`).
 */
export async function crearLector() {
  const propio = await lectorNavegador();
  if (propio) return propio;
  return lectorJsqr();
}
