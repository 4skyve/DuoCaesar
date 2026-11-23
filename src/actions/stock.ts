"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function getStockMovements(productId: string) {
  return prisma.stockMovement.findMany({
    where: { productId },
    include: { user: true, batch: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}

export async function getProductHistory(productId: string) {
  const [purchases, sales] = await Promise.all([
    prisma.purchase.findMany({
      where: {
        items: {
          some: {
            productId,
          },
        },
      },
      include: {
        supplier: true,
        items: {
          where: {
            productId,
          },
          include: {
            batch: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
    prisma.transaction.findMany({
      where: {
        items: {
          some: {
            productId,
          },
        },
      },
      include: {
        items: {
          where: {
            productId,
          },
          include: {
            batch: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
  ]);

  return { purchases, sales };
}
