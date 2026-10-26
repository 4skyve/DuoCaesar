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
  data: { label: string; href: string; order?: number }
) {
  await prisma.navigation_items.create({
    data: {
      id: crypto.randomUUID(),
      label: data.label,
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
  data: { label: string; href: string; order?: number; isActive?: boolean }
) {
  await prisma.navigation_items.update({
    where: { id },
    data,
  });
  revalidatePath(`/${locale}`);
}

export async function deleteNavigationItem(locale: string, id: string) {
  await prisma.navigation_items.delete({
    where: { id },
  });
  revalidatePath(`/${locale}`);
}
