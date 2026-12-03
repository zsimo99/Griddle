import { getAdminFromRequest, unauthorizedResponse } from "@/lib/auth";
import { listUploadedImages, saveUploadedImage } from "@/lib/uploads";

/** GET /api/uploads — list uploaded images (admin only). */
export async function GET(request: Request) {
  if (!(await getAdminFromRequest(request))) return unauthorizedResponse();
  return Response.json({ images: await listUploadedImages() });
}

/** POST /api/uploads (multipart/form-data, field "file") — upload a product image (admin only). */
export async function POST(request: Request) {
  if (!(await getAdminFromRequest(request))) return unauthorizedResponse();

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Expected multipart/form-data." }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "Missing 'file' field." }, { status: 400 });
  }

  try {
    const saved = await saveUploadedImage(file);
    return Response.json(saved, { status: 201 });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Upload failed." },
      { status: 400 }
    );
  }
}
