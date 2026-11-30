"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function resolveExpiredBatchAction(batchId: string, action: "dispose" | "return", locale: string) {
  const session = await getSession();
  if (!session || session.role !== "admin") throw new Error("FORBIDDEN");

  await prisma.$transaction(async (tx) => {
    const batch = await tx.stockBatch.findUniqueOrThrow({
      where: { id: batchId },
      include: { product: true },
    });

    if (batch.qty <= 0 || !batch.expiredDate || batch.expiredDate >= new Date()) {
      throw new Error("INVALID_EXPIRED_BATCH");
    }

    const qty = batch.qty;
    await tx.stockBatch.update({
      where: { id: batch.id },
      data: { qty: 0 },
    });
    await tx.stockMovement.create({
      data: {
        productId: batch.productId,
        stockBatchId: batch.id,
        createdBy: session.userId,
        qty: -qty,
        type: action === "dispose" ? "adjustment" : "purchase_return",
        note: `${
          action === "dispose" ? "Pemusnahan" : "Retur supplier"
        } batch kedaluwarsa: ${batch.product.name}`,
      },
    });
  });

  revalidatePath(`/${locale}/laporan`);
  revalidatePath(`/${locale}/produk`);
  revalidatePath(`/${locale}/dashboard`);
}
