import fs from "node:fs";
import path from "node:path";
import { CocoBirthdayExperience } from "@/app/components/coco-birthday-experience";

const SUPPORTED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);

function getCocoImages() {
  const imagesDir = path.join(process.cwd(), "images");

  if (!fs.existsSync(imagesDir)) {
    return [];
  }

  return fs
    .readdirSync(imagesDir)
    .filter((fileName) => SUPPORTED_EXTENSIONS.has(path.extname(fileName).toLowerCase()))
    .sort((left, right) => left.localeCompare(right))
    .map((fileName) => ({
      name: fileName,
      url: `/api/coco-image/${encodeURIComponent(fileName)}`,
    }));
}

export default function Home() {
  const images = getCocoImages();

  return <CocoBirthdayExperience images={images} />;
}
