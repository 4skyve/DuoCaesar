"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function getNavigationItems() {
  return prisma.navigation_items.findMany({
    orderBy: {
      order: "asc",
    },
  });
}

export async function createNavigationItem(
  locale: string,
  data: { label: string; labelEn?: string; href: string; order?: number }
) {
  await prisma.navigation_items.create({
    data: {
      id: crypto.randomUUID(),
      label_id: data.label,
      label_en: data.labelEn ?? data.label,
      href: data.href,
      order: data.order ?? 0,
      updatedAt: new Date(),
    },
  });
  revalidatePath(`/${locale}`);
}

export async function updateNavigationItem(
  locale: string,
  id: string,
  data: { label?: string; labelEn?: string; href?: string; order?: number; isActive?: boolean }
) {
  const updateData: Record<string, unknown> = {};
  if (data.label !== undefined) updateData.label_id = data.label;
  if (data.labelEn !== undefined) updateData.label_en = data.labelEn;
  if (data.href !== undefined) updateData.href = data.href;
  if (data.order !== undefined) updateData.order = data.order;
  if (data.isActive !== undefined) updateData.isActive = data.isActive;

  await prisma.navigation_items.update({
    where: { id },
    data: updateData,
  });
  revalidatePath(`/${locale}`);
}

export async function deleteNavigationItem(locale: string, id: string) {
  await prisma.navigation_items.delete({
    where: { id },
  });
  revalidatePath(`/${locale}`);
}
