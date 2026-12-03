"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, ImagePlus, Images, Loader2, RefreshCw, UploadCloud } from "lucide-react";
import { PRESET_FOOD_IMAGES } from "@/lib/types";

const MAX_DIMENSION = 1600;
const ACCEPT = "image/jpeg,image/png,image/webp,image/gif";

/** Downscale large photos in the browser and convert to WebP before uploading. */
async function prepareImage(file: File): Promise<Blob> {
  if (file.type === "image/gif") return file; // keep animation
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.86)
    );
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

function uploadWithProgress(blob: Blob, onProgress: (p: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const form = new FormData();
    const ext = blob.type.split("/")[1] ?? "jpg";
    form.append("file", blob, `upload.${ext}`);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      try {
        const body = JSON.parse(xhr.responseText);
        if (xhr.status === 201 && body.url) resolve(body.url);
        else reject(new Error(body.error ?? "Upload failed."));
      } catch {
        reject(new Error("Upload failed."));
      }
    };
    xhr.onerror = () => reject(new Error("Network error during upload."));
    xhr.open("POST", "/api/uploads");
    xhr.send(form);
  });
}

export function ImageUploader({
  value,
  onChange,
  onError,
}: {
  value: string;
  onChange: (url: string) => void;
  onError: (message: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [showGallery, setShowGallery] = useState(false);
  const [uploads, setUploads] = useState<string[] | null>(null);

  const handleFile = useCallback(
    async (file: File | undefined | null) => {
      if (!file) return;
      if (!ACCEPT.split(",").includes(file.type)) {
        onError("Please choose a JPG, PNG, WebP or GIF image.");
        return;
      }
      setProgress(0);
      try {
        const prepared = await prepareImage(file);
        if (prepared.size > 5 * 1024 * 1024) throw new Error("Image is too large (max 5 MB).");
        const url = await uploadWithProgress(prepared, setProgress);
        onChange(url);
        setUploads((list) => (list ? [url, ...list] : list));
      } catch (err) {
        onError(err instanceof Error ? err.message : "Upload failed.");
      } finally {
        setProgress(null);
      }
    },
    [onChange, onError]
  );

  // Paste an image from the clipboard while the editor is open
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const file = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith("image/"));
      if (file) {
        e.preventDefault();
        void handleFile(file);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [handleFile]);

  const openGallery = async () => {
    setShowGallery((v) => !v);
    if (uploads === null) {
      try {
        const res = await fetch("/api/uploads");
        const body = (await res.json()) as { images?: { url: string }[] };
        setUploads(body.images?.map((i) => i.url) ?? []);
      } catch {
        setUploads([]);
      }
    }
  };

  const uploading = progress !== null;
  const gallery = [...(uploads ?? []), ...PRESET_FOOD_IMAGES.map((p) => p.path)];

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void handleFile(e.dataTransfer.files[0]);
        }}
        className={`group relative aspect-[16/10] overflow-hidden rounded-3xl border-2 border-dashed transition ${
          dragging ? "scale-[1.01] border-brand bg-brand/5" : "border-ink/15 bg-white"
        }`}
      >
        {value ? (
          <img src={value} alt="Product preview" className="absolute inset-0 h-full w-full object-cover" />
        ) : null}

        {/* Overlay / empty state */}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className={`absolute inset-0 flex flex-col items-center justify-center gap-3 text-center transition ${
            value
              ? "bg-ink/55 text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
              : "text-ink/60"
          } ${dragging || uploading ? "!opacity-100" : ""}`}
        >
          {uploading ? (
            <>
              <Loader2 className="h-8 w-8 animate-spin" aria-hidden="true" />
              <span className="text-sm font-semibold">Uploading… {progress}%</span>
            </>
          ) : (
            <>
              <span
                className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
                  value ? "bg-white/15" : "bg-brand/10 text-brand-deep"
                }`}
              >
                {value ? <RefreshCw className="h-6 w-6" aria-hidden="true" /> : <UploadCloud className="h-7 w-7" aria-hidden="true" />}
              </span>
              <span className="text-sm font-semibold">
                {dragging ? "Drop it here" : value ? "Replace photo" : "Drop a photo, paste, or click to browse"}
              </span>
              {!value ? <span className="text-xs text-ink/40">JPG, PNG, WebP or GIF · up to 5 MB</span> : null}
            </>
          )}
        </button>

        {uploading ? (
          <div className="absolute inset-x-0 bottom-0 h-1.5 bg-white/30">
            <div className="h-full bg-brand transition-[width]" style={{ width: `${progress}%` }} />
          </div>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="sr-only"
        tabIndex={-1}
        aria-label="Upload product photo"
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex min-h-9 items-center gap-2 rounded-full bg-ink px-4 text-xs font-semibold text-white transition hover:bg-black disabled:opacity-50"
        >
          <ImagePlus className="h-4 w-4" aria-hidden="true" />
          Upload photo
        </button>
        <button
          type="button"
          onClick={openGallery}
          aria-expanded={showGallery}
          className="inline-flex min-h-9 items-center gap-2 rounded-full border border-ink/15 bg-white px-4 text-xs font-semibold text-ink/80 transition hover:border-ink/30"
        >
          <Images className="h-4 w-4" aria-hidden="true" />
          {showGallery ? "Hide library" : "Choose from library"}
        </button>
      </div>

      {showGallery ? (
        <div className="fade-up mt-3 grid grid-cols-4 gap-2 rounded-2xl border border-ink/10 bg-white p-2 sm:grid-cols-5">
          {uploads === null ? (
            <p className="col-span-full flex items-center justify-center gap-2 py-6 text-sm text-ink/50">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading…
            </p>
          ) : (
            gallery.map((url) => (
              <button
                key={url}
                type="button"
                onClick={() => onChange(url)}
                aria-label="Use this image"
                aria-pressed={value === url}
                className={`relative aspect-square overflow-hidden rounded-xl ring-offset-2 transition hover:opacity-90 ${
                  value === url ? "ring-2 ring-brand" : ""
                }`}
              >
                <img src={url} alt="" loading="lazy" className="h-full w-full object-cover" />
                {value === url ? (
                  <span className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-brand text-ink">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                ) : null}
              </button>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}
