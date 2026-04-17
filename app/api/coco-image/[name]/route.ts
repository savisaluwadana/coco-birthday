import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

const MIME_BY_EXTENSION: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ name: string }> },
) {
  const { name } = await context.params;

  const decodedName = decodeURIComponent(name);

  if (decodedName.includes("..") || decodedName.includes("/")) {
    return new NextResponse("Invalid file path", { status: 400 });
  }

  const filePath = path.join(process.cwd(), "images", decodedName);
  const extension = path.extname(decodedName).toLowerCase();
  const mimeType = MIME_BY_EXTENSION[extension];

  if (!mimeType || !fs.existsSync(filePath)) {
    return new NextResponse("Image not found", { status: 404 });
  }

  const fileBuffer = await fs.promises.readFile(filePath);

  return new NextResponse(fileBuffer, {
    headers: {
      "Content-Type": mimeType,
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}