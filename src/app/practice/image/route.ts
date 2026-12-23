import fs from "node:fs/promises";
import { resolveInSet, type PracticeSet } from "@/lib/practice";

// Serves archive images for the local practice browser. Disabled outside development.
export async function GET(request: Request) {
  if (process.env.NODE_ENV !== "development") return new Response("Not found", { status: 404 });

  const url = new URL(request.url);
  const set: PracticeSet = url.searchParams.get("set") === "full" ? "full" : "square";
  const file = resolveInSet(set, url.searchParams.get("path") ?? "");

  if (!file || !file.toLowerCase().endsWith(".jpg")) return new Response("Not found", { status: 404 });

  try {
    const bytes = await fs.readFile(file);
    return new Response(new Uint8Array(bytes), {
      headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=3600" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
