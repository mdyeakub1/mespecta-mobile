import { API_BASE_URL, http } from "@/api/http";

export type QrLoadResult = {
  url: string;
  objectUrl: string;
};

export async function loadQrImage(endpoint: string, seen = new Set<string>()): Promise<QrLoadResult> {
  if (seen.has(endpoint)) throw new Error("Circular QR response");
  seen.add(endpoint);

  const response = await http.get<ArrayBuffer>(endpoint, {
    responseType: "arraybuffer",
    transformResponse: (data) => data,
  });
  const contentType = String(response.headers["content-type"] ?? "").toLowerCase();
  const bytes = response.data;

  if (contentType.includes("image/")) {
    return objectUrlFromBlob(new Blob([bytes], { type: contentType }));
  }

  const text = new TextDecoder().decode(bytes).trim();
  const extracted = extractQrValue(text);

  if (!extracted && looksLikeImageBytes(bytes)) {
    return objectUrlFromBlob(new Blob([bytes], { type: inferImageType(bytes) }));
  }

  if (!extracted) throw new Error("QR response did not contain an image");

  if (extracted.startsWith("data:image/")) {
    return { url: extracted, objectUrl: "" };
  }

  if (looksLikeBase64Image(extracted)) {
    return { url: `data:image/png;base64,${extracted.replace(/\s/g, "")}`, objectUrl: "" };
  }

  return loadQrImage(normalizeQrUrl(extracted), seen);
}

function objectUrlFromBlob(blob: Blob): QrLoadResult {
  const objectUrl = URL.createObjectURL(blob);
  return { url: objectUrl, objectUrl };
}

function extractQrValue(text: string) {
  if (!text) return "";
  if (text.startsWith("data:image/") || text.startsWith("/") || text.startsWith("http")) return text.replace(/^"|"$/g, "");

  try {
    const json = JSON.parse(text);
    const unwrapped = json?.data ?? json;
    if (typeof unwrapped === "string") return unwrapped;
    return (
      unwrapped?.qrCodeUrl ??
      unwrapped?.qrCodeURL ??
      unwrapped?.qrUrl ??
      unwrapped?.url ??
      unwrapped?.imageUrl ??
      unwrapped?.base64 ??
      unwrapped?.qrCode ??
      ""
    );
  } catch {
    return text.replace(/^"|"$/g, "");
  }
}

function normalizeQrUrl(value: string) {
  if (value.startsWith(API_BASE_URL)) return value.slice(API_BASE_URL.length);
  if (value.startsWith("http")) return value;
  return value.startsWith("/") ? value : `/${value}`;
}

function looksLikeBase64Image(value: string) {
  return /^[A-Za-z0-9+/=\s]+$/.test(value) && value.replace(/\s/g, "").length > 80;
}

function looksLikeImageBytes(bytes: ArrayBuffer) {
  const view = new Uint8Array(bytes);
  return (
    (view[0] === 0x89 && view[1] === 0x50 && view[2] === 0x4e && view[3] === 0x47) ||
    (view[0] === 0xff && view[1] === 0xd8) ||
    (view[0] === 0x47 && view[1] === 0x49 && view[2] === 0x46) ||
    (view[0] === 0x52 && view[1] === 0x49 && view[2] === 0x46 && view[8] === 0x57 && view[9] === 0x45 && view[10] === 0x42 && view[11] === 0x50)
  );
}

function inferImageType(bytes: ArrayBuffer) {
  const view = new Uint8Array(bytes);
  if (view[0] === 0xff && view[1] === 0xd8) return "image/jpeg";
  if (view[0] === 0x47 && view[1] === 0x49 && view[2] === 0x46) return "image/gif";
  if (view[0] === 0x52 && view[1] === 0x49 && view[2] === 0x46) return "image/webp";
  return "image/png";
}
