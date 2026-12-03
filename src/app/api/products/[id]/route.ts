import { revalidatePath } from "next/cache";
import { getAdminFromRequest, unauthorizedResponse } from "@/lib/auth";
import { deleteProduct, updateProduct } from "@/lib/store";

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
      price?: number;
      image?: string;
      categoryId?: string;
      discountPercent?: number;
      isPopular?: boolean;
    };
    const updated = await updateProduct(id, body);
    revalidatePath("/", "layout");
    return Response.json({ product: updated });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Failed to update product" },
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
    await deleteProduct(id);
    revalidatePath("/", "layout");
    return Response.json({ ok: true });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Failed to delete product" },
      { status: 400 }
    );
  }
}

