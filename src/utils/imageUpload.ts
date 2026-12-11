import { extractEmbeddedTextFromFile } from "./idVerification";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

/**
 * Reads a File via FileReader.readAsDataURL and compresses it on an offscreen
 * <canvas> to a maximum width of 1000px at 0.75 JPEG quality.
 */
export async function compressImageFileToDataUrl(file: File): Promise<string> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error("Only JPG, PNG, and WebP images are supported.");
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxWidth = 1000;
      let targetWidth = img.width;
      let targetHeight = img.height;

      if (targetWidth > maxWidth) {
        targetHeight = Math.round((targetHeight * maxWidth) / targetWidth);
        targetWidth = maxWidth;
      }

      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }

      // Fill white background before JPEG export so transparent PNGs stay clean
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, targetWidth, targetHeight);
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

      resolve(canvas.toDataURL("image/jpeg", 0.75));
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

export function extractMimeAndBase64(dataUrl: string): {
  mimeType: string;
  base64: string;
} | null {
  const match = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
  if (!match) return null;
  return {
    mimeType: match[1],
    base64: match[2],
  };
}

export function isPdfDataUrl(dataUrl?: string | null): boolean {
  return Boolean(dataUrl && dataUrl.startsWith("data:application/pdf"));
}

export async function readGovtIdProofFile(file: File): Promise<{
  dataUrl: string;
  fileName: string;
  isPdf: boolean;
  extractedText: string;
}> {
  const extractedText = await extractEmbeddedTextFromFile(file);

  if (ALLOWED_MIME_TYPES.has(file.type)) {
    const dataUrl = await compressImageFileToDataUrl(file);
    return { dataUrl, fileName: file.name, isPdf: false, extractedText };
  }

  if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
    const maxBytes = 2.5 * 1024 * 1024;
    if (file.size > maxBytes) {
      throw new Error("PDF Government ID Proof must be smaller than 2.5 MB.");
    }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("Failed to read PDF file."));
      reader.readAsDataURL(file);
    });
    return { dataUrl, fileName: file.name, isPdf: true, extractedText };
  }

  throw new Error(
    "Only JPG, PNG, WebP, or PDF files are supported for Government ID Proof.",
  );
}
