// Archivos (fotos, permisos médicos). Sandbox: se guardan como data URL dentro de la fila.
// Etapa 7: el mismo contrato sube a Storage privado y guarda la ruta; `urlDe` pedirá URL firmada.

/** Reduce una imagen a un cuadrado de 160 px y devuelve un data URL JPEG. */
export function reducirFoto(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = reject;
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const s = 160, cv = document.createElement("canvas"); cv.width = cv.height = s;
        const ctx = cv.getContext("2d"), m = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, s, s);
        resolve(cv.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = reject; img.src = r.result;
    };
    r.readAsDataURL(file);
  });
}

/** Lee un archivo (PDF o imagen) como data URL. Límite en MB. */
export function leerArchivo(file, maxMB = 3) {
  return new Promise((resolve, reject) => {
    if (file.size > maxMB * 1024 * 1024) return reject(new Error("El archivo supera " + maxMB + " MB. Usa un PDF o imagen más ligero."));
    const r = new FileReader();
    r.onerror = reject;
    r.onload = () => resolve({ nombre: file.name, tipo: file.type, data: r.result });
    r.readAsDataURL(file);
  });
}

/** URL visualizable a partir de lo guardado en *_path. */
export function urlDe(path) { return path && (path.startsWith("data:") || path.startsWith("http")) ? path : null; }

export function descargar(path, nombre) {
  const a = document.createElement("a"); a.href = path; a.download = nombre || "archivo"; a.click();
}
