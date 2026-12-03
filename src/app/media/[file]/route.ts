import { readUploadedImage } from "@/lib/uploads";

/**
 * Serves uploaded product images from Neon Object Storage.
 * The long immutable cache lets browsers and Vercel's CDN cache each image after the first request.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> }
) {
  const { file } = await params;
  const image = await readUploadedImage(file);
  if (!image) return new Response("Not found", { status: 404 });

  const headers: Record<string, string> = {
    "Content-Type": image.contentType,
    "Cache-Control": "public, max-age=31536000, immutable",
    "CDN-Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'",
  };
  if (image.size !== undefined) headers["Content-Length"] = String(image.size);

  return new Response(image.body, { headers });
}
