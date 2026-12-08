import { prisma } from "@/lib/prisma";

export function getGalleryImages() {
  return prisma.galleryImage.findMany({ orderBy: { position: "asc" } });
}