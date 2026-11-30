"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { DiscountType, PaymentMethod } from "@prisma/client";
import { allocateFefo, type BatchAllocation } from "@/lib/stock/fefo";
export type { BatchAllocation };

export type CartLine = {
  productId: string;
  qty: number;
  discountType?: DiscountType;
  discountValue?: number;
  batchAllocations?: BatchAllocation[];
};

function generateTransactionNumber() {
  const now = new Date();
  const stamp = now.toISOString().replace(/\D/g, "").slice(0, 14);
  return `TRX-${stamp}-${Math.floor(Math.random() * 900 + 100)}`;
}

/* Ambil daftar transaksi dengan pagination. */
export async function getTransactions(opts: {
  page?: number;
  perPage?: number;
}) {
  const page = opts.page ?? 1;
  const perPage = opts.perPage ?? 20;

  const [items, total] = await Promise.all([
    prisma.transaction.findMany({
      include: { user: true, items: { include: { product: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.transaction.count(),
  ]);

  return { items, total, page, perPage, totalPages: Math.max(1, Math.ceil(total / perPage)) };
}

/**
 * Retur/Refund transaksi POS: mengembalikan stok tiap item, mencatat
 * StockMovement tipe "return", dan menandai transaksi berstatus "returned".
 * hnya Admin
 */
export async function refundTransaction(locale: string, transactionId: string) {
  const session = await getSession();
  if (!session || session.role !== "admin") throw new Error("FORBIDDEN");

  await prisma.$transaction(async (tx) => {
    const transaction = await tx.transaction.findUniqueOrThrow({
      where: { id: transactionId },
      include: { items: true },
    });
    if (transaction.status !== "completed") throw new Error("INVALID_STATE");

    for (const item of transaction.items) {
      if (item.batchId) {
        await tx.stockBatch.update({
          where: { id: item.batchId },
          data: { qty: { increment: item.qty } },
        });
      }
      await tx.stockMovement.create({
        data: {
          productId: item.productId,
          stockBatchId: item.batchId || null,
          createdBy: session.userId,
          qty: item.qty,
          type: "return",
          note: `Retur transaksi ${transaction.transactionNumber}`,
        },
      });
    }

    await tx.transaction.update({ where: { id: transactionId }, data: { status: "returned" } });
  });

  revalidatePath(`/${locale}/riwayat`);
  revalidatePath(`/${locale}/dashboard`);
}

/**
 * Hapus data transaksi (murni untuk keperluan bersih-bersih data uji coba/demo,
 * BUKAN alur bisnis retur). Tidak mengembalikan stok. Admin only.
 */
export async function deleteTransaction(locale: string, transactionId: string) {
  const session = await getSession();
  if (!session || session.role !== "admin") throw new Error("FORBIDDEN");

  await prisma.$transaction(async (tx) => {
    await tx.transactionItem.deleteMany({ where: { transactionId } });
    await tx.transaction.delete({ where: { id: transactionId } });
  });

  revalidatePath(`/${locale}/riwayat`);
  revalidatePath(`/${locale}/dashboard`);
}

/**
 * Membuat transaksi POS (offline). Sesuai NF-09: pengecekan stok dan
 * pengurangan stok dilakukan dalam satu database transaction (atomik)
 * agar tidak terjadi race condition / stok minus.
 */
export async function createPosTransaction(
  locale: string,
  lines: CartLine[],
  paymentMethod: PaymentMethod,
  discountGrand: number = 0
) {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHENTICATED");
  if (lines.length === 0) throw new Error("EMPTY_CART");

  const result = await prisma.$transaction(async (tx) => {
    let subtotal = 0;
    const transactionNumber = generateTransactionNumber();

    const itemsData = [];
    for (const line of lines) {
      const product = await tx.product.findUniqueOrThrow({
        where: { id: line.productId },
      });

      // Read current batches inside this transaction. The conditional update below
      // acts as the row lock and prevents concurrent checkout from making stock negative.
      const batches = await tx.stockBatch.findMany({
        where: { productId: line.productId, qty: { gt: 0 } },
        orderBy: [{ expiredDate: "asc" }, { createdAt: "asc" }],
      });
      const batchSnapshot = batches.map((batch) => ({
        id: batch.id,
        qty: batch.qty,
        expiredDate: batch.expiredDate,
        createdAt: batch.createdAt,
      }));
      const suggestedAllocations = allocateFefo(batchSnapshot, line.qty);
      const suggestedBatchId = suggestedAllocations[0]?.batchId ?? null;
      const allocations = line.batchAllocations?.length
        ? line.batchAllocations
        : suggestedAllocations;
      const requestedAllocationQty = allocations.reduce((sum, allocation) => sum + allocation.qty, 0);
      if (requestedAllocationQty !== line.qty) {
        throw new Error(`INVALID_BATCH_ALLOCATION:${product.name}`);
      }

      let remainingQtyToAllocate = line.qty;
      let itemDiscount = 0;
      if (line.discountType === "percentage" && line.discountValue) {
        itemDiscount = (line.qty * product.price) * (line.discountValue / 100);
      } else if (line.discountType === "nominal" && line.discountValue) {
        itemDiscount = line.discountValue;
      }

      const itemSubtotal = (product.price * line.qty) - itemDiscount;
      subtotal += itemSubtotal;

      // Allocate by FEFO or explicit cashier selection.
      for (const allocation of allocations) {
        if (remainingQtyToAllocate <= 0) break;
        const batch = batches.find((candidate) => candidate.id === allocation.batchId);
        if (!batch || batch.qty <= 0 || batch.productId !== product.id) {
          throw new Error(`INVALID_BATCH:${product.name}`);
        }
        const takeQty = allocation.qty;
        if (!Number.isInteger(takeQty) || takeQty <= 0 || takeQty > batch.qty) {
          throw new Error(`OUT_OF_STOCK:${product.name}`);
        }
        if (batch.expiredDate && batch.expiredDate <= new Date()) {
          throw new Error(`EXPIRED_BATCH:${product.name}`);
        }
        if (takeQty > remainingQtyToAllocate) {
          throw new Error(`INVALID_BATCH_ALLOCATION:${product.name}`);
        }

        const updatedBatch = await tx.stockBatch.updateMany({
          where: { id: batch.id, qty: { gte: takeQty } },
          data: { qty: { decrement: takeQty } },
        });
        if (updatedBatch.count !== 1) {
          throw new Error(`OUT_OF_STOCK:${product.name}`);
        }

        itemsData.push({
          productId: product.id,
          batchId: batch.id,
          suggestedBatchId,
          qty: takeQty,
          price: product.price,
          discountType: line.discountType || "none",
          discountValue: line.discountValue || 0,
          subtotal: Math.round(itemSubtotal * (takeQty / line.qty)),
        });

        await tx.stockMovement.create({
          data: {
            productId: product.id,
            stockBatchId: batch.id,
            createdBy: session.userId,
            qty: -takeQty,
            type: "transaction",
            note: `Transaksi POS ${transactionNumber}`,
          },
        });

        remainingQtyToAllocate -= takeQty;
      }
    }

    const finalTotal = subtotal - discountGrand;

    return await tx.transaction.create({
      data: {
        transactionNumber,
        user: session.userId ? { connect: { id: session.userId } } : undefined,
        source: "pos",
        discountGrand,
        total: finalTotal,
        paymentMethod,
        status: "completed",
        items: {
          create: itemsData,
        },
      },
    });
  }, { timeout: 10000 });

  revalidatePath(`/${locale}/kasir`);
  revalidatePath(`/${locale}/produk`);
  revalidatePath(`/${locale}/riwayat`);
  revalidatePath(`/${locale}/dashboard`);
  return result;
}
