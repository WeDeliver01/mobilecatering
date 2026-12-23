import fs from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-dynamic";

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

// `next start` only serves files that were in /public when it booted, so a photo
// uploaded while the app is running 404s until the next restart. This serves them.
export async function GET(_req: Request, { params }: { params: { name: string } }) {
  const match = /^[a-z0-9-]+\.(jpg|png|webp)$/i.exec(params.name);
  if (!match) return new Response("Not found", { status: 404 });
  try {
    const bytes = await fs.readFile(path.join(process.cwd(), "public", "uploads", params.name));
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": TYPES[match[1].toLowerCase()],
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
