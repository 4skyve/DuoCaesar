"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function getNavigationItems() {
  return prisma.navigationItem.findMany({
    orderBy: {
      order: "asc",
    },
  });
}

export async function createNavigationItem(
  locale: string,
  data: { label: string; href: string; order?: number }
) {
  await prisma.navigationItem.create({
    data,
  });
  revalidatePath(`/${locale}`);
}

export async function updateNavigationItem(
  locale: string,
  id: string,
  data: { label: string; href: string; order?: number; isActive?: boolean }
) {
  await prisma.navigationItem.update({
    where: { id },
    data,
  });
  revalidatePath(`/${locale}`);
}

export async function deleteNavigationItem(locale: string, id: string) {
  await prisma.navigationItem.delete({
    where: { id },
  });
  revalidatePath(`/${locale}`);
}
