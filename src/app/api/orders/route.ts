import { NextResponse } from "next/server";
import { createOrder } from "@/lib/orders";
import { orderSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = orderSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid order", details: parsed.error.issues.map((issue) => issue.message) },
      { status: 400 },
    );
  }

  const result = createOrder(parsed.data);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 422 });
  }

  return NextResponse.json({ id: result.id }, { status: 201 });
}
