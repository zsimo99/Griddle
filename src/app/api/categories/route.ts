import { revalidatePath } from "next/cache";
import { getAdminFromRequest, unauthorizedResponse } from "@/lib/auth";
import { addCategory, getStoreData } from "@/lib/store";
import type { CategoryIconKey } from "@/lib/types";

export async function GET() {
  const data = await getStoreData();
  return Response.json({ categories: data.categories });
}

export async function POST(request: Request) {
  if (!(await getAdminFromRequest(request))) return unauthorizedResponse();
  try {
    const body = (await request.json()) as {
      name?: string;
      description?: string;
      icon?: CategoryIconKey;
      discountPercent?: number;
    };
    const created = await addCategory({
      name: body.name ?? "",
      description: body.description,
      icon: body.icon,
      discountPercent: body.discountPercent,
    });
    revalidatePath("/", "layout");
    return Response.json({ category: created }, { status: 201 });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Invalid request" },
      { status: 400 }
    );
  }
}
