/**
 * Utilidad cliente para procesar PDFs y generar miniaturas optimizadas en imagen (WebP / JPEG).
 * Utiliza PDF.js de Mozilla cargado dinámicamente sin sobrecargar el bundle de Next.js.
 */

const PDFJS_SCRIPT_SRC = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
const PDFJS_WORKER_SRC = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

let pdfJsPromise: Promise<any> | null = null;

export async function getPdfJs(): Promise<any> {
  if (typeof window === "undefined") {
    throw new Error("getPdfJs solo puede ejecutarse en el navegador.");
  }

  const win = window as any;
  if (win.pdfjsLib) {
    return win.pdfjsLib;
  }

  if (pdfJsPromise) {
    return pdfJsPromise;
  }

  pdfJsPromise = new Promise((resolve, reject) => {
    // Verificar si ya existe el script en el DOM
    const existing = document.querySelector(`script[src="${PDFJS_SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener("load", () => {
        if (win.pdfjsLib) {
          win.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_SRC;
          resolve(win.pdfjsLib);
        } else {
          reject(new Error("PDF.js cargó pero window.pdfjsLib no está disponible."));
        }
      });
      existing.addEventListener("error", () => reject(new Error("Error al cargar PDF.js")));
      return;
    }

    const script = document.createElement("script");
    script.src = PDFJS_SCRIPT_SRC;
    script.async = true;
    script.crossOrigin = "anonymous";
    script.onload = () => {
      if (win.pdfjsLib) {
        win.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_SRC;
        resolve(win.pdfjsLib);
      } else {
        reject(new Error("No se pudo inicializar pdfjsLib."));
      }
    };
    script.onerror = () => {
      pdfJsPromise = null;
      reject(new Error("Error de red al cargar el script de PDF.js"));
    };
    document.head.appendChild(script);
  });

  return pdfJsPromise;
}

/**
 * Convierte un File PDF o un ArrayBuffer a un Blob de imagen (WebP o JPEG)
 * renderizando la primera página a escala adecuada para miniaturas.
 */
export async function generatePdfThumbnailBlob(
  source: File | ArrayBuffer | Uint8Array,
  targetWidth = 800
): Promise<Blob> {
  const pdfjsLib = await getPdfJs();

  let data: ArrayBuffer | Uint8Array;
  if (source instanceof File) {
    data = await source.arrayBuffer();
  } else {
    data = source;
  }

  const loadingTask = pdfjsLib.getDocument({
    data,
    useSystemFonts: true,
  });

  const pdfDoc = await loadingTask.promise;
  const page = await pdfDoc.getPage(1);

  const initialViewport = page.getViewport({ scale: 1.0 });
  const scale = Math.max(0.5, Math.min(2.5, targetWidth / initialViewport.width));
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);

  const context = canvas.getContext("2d", { alpha: false });
  if (!context) {
    throw new Error("No se pudo obtener el contexto 2D del canvas.");
  }

  // Fondo blanco por defecto para PDFs transparentes
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({
    canvasContext: context,
    viewport,
  }).promise;

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          // Fallback a JPEG si WebP no es soportado
          canvas.toBlob(
            (fallbackBlob) => {
              if (fallbackBlob) resolve(fallbackBlob);
              else reject(new Error("No se pudo exportar el canvas a imagen."));
            },
            "image/jpeg",
            0.88
          );
        }
      },
      "image/webp",
      0.88
    );
  });
}

/**
 * Intenta generar una miniatura desde una URL remota de PDF.
 */
export async function generateThumbnailFromUrl(
  pdfUrl: string,
  targetWidth = 800
): Promise<Blob> {
  const pdfjsLib = await getPdfJs();

  const loadingTask = pdfjsLib.getDocument({
    url: pdfUrl,
    withCredentials: false,
    useSystemFonts: true,
  });

  const pdfDoc = await loadingTask.promise;
  const page = await pdfDoc.getPage(1);

  const initialViewport = page.getViewport({ scale: 1.0 });
  const scale = Math.max(0.5, Math.min(2.5, targetWidth / initialViewport.width));
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);

  const context = canvas.getContext("2d", { alpha: false });
  if (!context) {
    throw new Error("No se pudo obtener el contexto 2D del canvas.");
  }

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({
    canvasContext: context,
    viewport,
  }).promise;

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("No se pudo exportar la miniatura a WebP."));
      },
      "image/webp",
      0.88
    );
  });
}
