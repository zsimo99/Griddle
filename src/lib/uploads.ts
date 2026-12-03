import "server-only";
import { randomUUID } from "node:crypto";
import {
  GetObjectCommand,
  ListObjectsV2Command,
  NoSuchKey,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

/**
 * Product photos live in Neon Object Storage (S3-compatible).
 * Images are served back through /media/<file> so URLs stay stable and cacheable.
 */

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
export const MEDIA_PREFIX = "/media/";
const KEY_PREFIX = "products/";

const TYPES = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
} as const;
type Ext = keyof typeof TYPES;

const FILE_NAME_RE = /^[a-f0-9-]{36}\.(jpg|png|webp|gif)$/;

type GlobalWithS3 = typeof globalThis & { __griddleS3?: S3Client };

function bucket(): string {
  return process.env.NEON_STORAGE_BUCKET || "griddle-uploads";
}

function s3(): S3Client {
  const g = globalThis as GlobalWithS3;
  if (!g.__griddleS3) {
    const { AWS_ENDPOINT_URL_S3, AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY } = process.env;
    if (!AWS_ENDPOINT_URL_S3 || !AWS_ACCESS_KEY_ID || !AWS_SECRET_ACCESS_KEY) {
      throw new Error(
        "Neon Object Storage is not configured. Set AWS_ENDPOINT_URL_S3, AWS_REGION, AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY."
      );
    }
    g.__griddleS3 = new S3Client({
      region: AWS_REGION || "us-east-2",
      endpoint: AWS_ENDPOINT_URL_S3,
      credentials: { accessKeyId: AWS_ACCESS_KEY_ID, secretAccessKey: AWS_SECRET_ACCESS_KEY },
      forcePathStyle: true,
      requestChecksumCalculation: "WHEN_REQUIRED",
      maxAttempts: 4, // retries 503 SlowDown with backoff
    });
  }
  return g.__griddleS3;
}

/** Detect the real image type from the file's magic bytes (never trust the client's MIME type). */
function sniffImageType(buf: Buffer): Ext | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (buf.toString("ascii", 0, 6) === "GIF87a" || buf.toString("ascii", 0, 6) === "GIF89a") return "gif";
  return null;
}

export async function saveUploadedImage(file: File): Promise<{ url: string; size: number }> {
  if (file.size === 0) throw new Error("The file is empty.");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("Image is too large (max 5 MB).");

  const buf = Buffer.from(await file.arrayBuffer());
  const ext = sniffImageType(buf);
  if (!ext) throw new Error("Only JPG, PNG, WebP or GIF images are allowed.");

  const name = `${randomUUID()}.${ext}`;
  await s3().send(
    new PutObjectCommand({
      Bucket: bucket(),
      Key: `${KEY_PREFIX}${name}`,
      Body: buf,
      ContentType: TYPES[ext],
      CacheControl: "public, max-age=31536000, immutable",
    })
  );
  return { url: `${MEDIA_PREFIX}${name}`, size: buf.length };
}

export async function listUploadedImages(): Promise<{ url: string; uploadedAt: number }[]> {
  const items: { url: string; uploadedAt: number }[] = [];
  let token: string | undefined;
  do {
    const page = await s3().send(
      new ListObjectsV2Command({ Bucket: bucket(), Prefix: KEY_PREFIX, ContinuationToken: token })
    );
    for (const obj of page.Contents ?? []) {
      const name = obj.Key?.slice(KEY_PREFIX.length) ?? "";
      if (FILE_NAME_RE.test(name)) {
        items.push({ url: `${MEDIA_PREFIX}${name}`, uploadedAt: obj.LastModified?.getTime() ?? 0 });
      }
    }
    token = page.IsTruncated ? page.NextContinuationToken : undefined;
  } while (token);
  return items.sort((a, b) => b.uploadedAt - a.uploadedAt);
}

export async function readUploadedImage(
  name: string
): Promise<{ body: ReadableStream; contentType: string; size?: number } | null> {
  if (!FILE_NAME_RE.test(name)) return null; // only our own generated names
  try {
    const res = await s3().send(
      new GetObjectCommand({ Bucket: bucket(), Key: `${KEY_PREFIX}${name}` })
    );
    if (!res.Body) return null;
    const ext = name.split(".").pop() as Ext;
    return {
      body: res.Body.transformToWebStream(),
      contentType: TYPES[ext],
      size: res.ContentLength,
    };
  } catch (err) {
    if (err instanceof NoSuchKey || (err as { name?: string })?.name === "NoSuchKey") return null;
    throw err;
  }
}
