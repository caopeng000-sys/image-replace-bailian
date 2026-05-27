import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "./constants";

export { MAX_IMAGE_BYTES } from "./constants";

const ALLOWED_TYPES = new Set<string>(ALLOWED_IMAGE_TYPES);

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.has(file.type)) {
    return "仅支持 JPEG、PNG、WebP 格式";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return "单张图片不能超过 10MB";
  }
  return null;
}

export async function fileToBase64DataUrl(file: File): Promise<string> {
  const buffer = Buffer.from(await file.arrayBuffer());
  const base64 = buffer.toString("base64");
  return `data:${file.type};base64,${base64}`;
}
