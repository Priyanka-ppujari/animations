import { NextResponse } from "next/server";
import { listProducts } from "@/lib/products";

export async function GET(request: Request) {
  const featuredOnly = new URL(request.url).searchParams.get("featured") === "1";
  return NextResponse.json({ products: listProducts({ featuredOnly }) });
}
