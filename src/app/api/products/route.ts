import { revalidatePath } from "next/cache";
import { getAdminFromRequest, unauthorizedResponse } from "@/lib/auth";
import { addProduct, getStoreData } from "@/lib/store";

export async function GET() {
  const data = await getStoreData();
  return Response.json({ products: data.products, categories: data.categories });
}

export async function POST(request: Request) {
  if (!(await getAdminFromRequest(request))) return unauthorizedResponse();
  try {
    const body = (await request.json()) as {
      name?: string;
      description?: string;
      price?: number;
      image?: string;
      categoryId?: string;
      discountPercent?: number;
      isPopular?: boolean;
    };
    const created = await addProduct({
      name: body.name ?? "",
      description: body.description,
      price: Number(body.price),
      image: body.image,
      categoryId: body.categoryId ?? "",
      discountPercent: body.discountPercent,
      isPopular: body.isPopular,
    });
    revalidatePath("/", "layout");
    return Response.json({ product: created }, { status: 201 });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Invalid request" },
      { status: 400 }
    );
  }
}
