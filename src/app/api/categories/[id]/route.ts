import { revalidatePath } from "next/cache";
import { getAdminFromRequest, unauthorizedResponse } from "@/lib/auth";
import { deleteCategory, updateCategory } from "@/lib/store";
import type { CategoryIconKey } from "@/lib/types";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await getAdminFromRequest(request))) return unauthorizedResponse();
  try {
    const { id } = await params;
    const body = (await request.json()) as {
      name?: string;
      description?: string;
      icon?: CategoryIconKey;
      discountPercent?: number;
    };
    const updated = await updateCategory(id, body);
    revalidatePath("/", "layout");
    return Response.json({ category: updated });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Failed to update category" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await getAdminFromRequest(request))) return unauthorizedResponse();
  try {
    const { id } = await params;
    const result = await deleteCategory(id);
    revalidatePath("/", "layout");
    return Response.json({ ok: true, ...result });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Failed to delete category" },
      { status: 400 }
    );
  }
}

