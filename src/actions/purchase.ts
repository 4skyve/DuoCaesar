"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import type { DiscountType, PurchaseStatus } from "@prisma/client";

function generatePurchaseNumber() {
  const now = new Date();
  const stamp = now.toISOString().replace(/\D/g, "").slice(0, 14);
  return `PO-${stamp}-${Math.floor(Math.random() * 900 + 100)}`;
}

/* Get all purchases with pagination */
export async function getPurchases(opts: { page?: number; perPage?: number; supplierId?: string; startDate?: string; endDate?: string }) {
  const page = opts.page ?? 1;
  const perPage = opts.perPage ?? 20;
  const session = await getSession();
  if (!session) throw new Error("UNAUTHENTICATED");

  const where: any = {};
  if (opts.supplierId) where.supplierId = opts.supplierId;
  if (opts.startDate || opts.endDate) {
    where.createdAt = {};
    if (opts.startDate) where.createdAt.gte = new Date(opts.startDate);
    if (opts.endDate) where.createdAt.lte = new Date(opts.endDate);
  }

  const [items, total] = await Promise.all([
    prisma.purchase.findMany({
      include: {
        supplier: true,
        user: true,
        items: {
          include: { product: true },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.purchase.count({ where }),
  ]);

  return { items, total, page, perPage, totalPages: Math.max(1, Math.ceil(total / perPage)) };
}

/* Get purchase by ID */
export async function getPurchaseById(id: string) {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHENTICATED");

  const purchase = await prisma.purchase.findUnique({
    where: { id },
    include: {
      supplier: true,
      user: true,
      items: {
        include: { product: true },
      },
    },
  });

  if (!purchase) return null;

  return {
    ...purchase,
    user: purchase.user ? { name: purchase.user.username } : { name: "System" },
  };
}

/* Create purchase (stock in) */
export async function createPurchase(
  locale: string,
  data: {
    supplierId: string;
    items: {
      productId: string;
      qty: number;
      purchasePrice: number;
      discountType: DiscountType;
      discountValue: number;
    }[];
    discountGrand: number;
    note?: string;
  }
) {
  const session = await getSession();
  if (!session || session.role !== "admin") throw new Error("FORBIDDEN");
  if (data.items.length === 0) throw new Error("EMPTY_CART");

  // Validate products exist
  const productIds = data.items.map((i) => i.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
  });
  if (products.length !== productIds.length) {
    throw new Error("PRODUCT_NOT_FOUND");
  }

  const purchaseNumber = generatePurchaseNumber();

  // Calculate subtotals and validate
  let subtotal = 0;
  const itemsData: any[] = [];

  for (const item of data.items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) continue;

    let itemDiscount = 0;
    if (item.discountType === "percentage") {
      itemDiscount = (item.qty * item.purchasePrice) * (item.discountValue / 100);
    } else if (item.discountType === "nominal") {
      itemDiscount = Math.min(item.discountValue, item.qty * item.purchasePrice);
    }

    const itemSubtotal = (item.qty * item.purchasePrice) - itemDiscount;
    subtotal += itemSubtotal;

    itemsData.push({
      productId: item.productId,
      qty: item.qty,
      purchasePrice: item.purchasePrice,
      discountType: item.discountType,
      discountValue: item.discountValue,
      subtotal: itemSubtotal,
    });
  }

  // Validate grand discount
  const discountGrand = Math.max(0, Math.min(data.discountGrand, subtotal));
  const total = subtotal - discountGrand;

  if (total <= 0) {
    throw new Error("INVALID_TOTAL");
  }

  // Create purchase with stock update (atomic transaction)
  const purchase = await prisma.$transaction(async (tx) => {
    const purchaseData = await tx.purchase.create({
      data: {
        purchaseNumber,
        supplierId: data.supplierId,
        userId: session.userId,
        subtotal,
        discountGrand,
        total,
        note: data.note || null,
        status: "completed",
        items: {
          create: itemsData,
        },
      },
    });

    // Update stock and create StockMovement for each item
    for (const item of itemsData) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.qty } },
      });

      await tx.stockMovement.create({
        data: {
          productId: item.productId,
          createdBy: session.userId,
          qty: item.qty,
          type: "purchase",
          note: `Pembelian ${purchaseNumber}`,
        },
      });
    }

    return purchaseData;
  });

  revalidatePath(`/${locale}/pembelian`);
  revalidatePath(`/${locale}/pembelian/riwayat`);
  revalidatePath(`/${locale}/dashboard`);
  revalidatePath(`/${locale}/produk`);

  return purchase;
}

/* Cancel/Refund purchase (stock out) */
export async function cancelPurchase(locale: string, purchaseId: string) {
  const session = await getSession();
  if (!session || session.role !== "admin") throw new Error("FORBIDDEN");

  const purchase = await prisma.purchase.findUnique({
    where: { id: purchaseId },
    include: { items: true },
  });

  if (!purchase || purchase.status !== "completed") {
    throw new Error("INVALID_PURCHASE_STATUS");
  }

  // Validate purchase is not too old (optional: max 7 days)
  const purchaseDate = new Date(purchase.createdAt);
  const daysDiff = (new Date().getTime() - purchaseDate.getTime()) / (1000 * 3600 * 24);
  if (daysDiff > 7) {
    throw new Error("PURCHASE_TOO_OLD");
  }

  // Reverse stock update (atomic transaction)
  await prisma.$transaction(async (tx) => {
    // Update stock for each item
    for (const item of purchase.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.qty } },
      });

      await tx.stockMovement.create({
        data: {
          productId: item.productId,
          createdBy: session.userId,
          qty: -item.qty,
          type: "purchase_return",
          note: `Retur pembelian ${purchase.purchaseNumber}`,
        },
      });
    }

    // Update purchase status
    await tx.purchase.update({
      where: { id: purchaseId },
      data: { status: "cancelled" },
    });
  });

  revalidatePath(`/${locale}/pembelian/riwayat`);
  revalidatePath(`/${locale}/dashboard`);
  revalidatePath(`/${locale}/produk`);
}

/* Get supplier purchases summary */
export async function getSupplierPurchasesSummary(supplierId: string) {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHENTICATED");

  return prisma.purchase.aggregate({
    where: { supplierId },
    _sum: { total: true, subtotal: true, discountGrand: true },
    _count: true,
    _min: { createdAt: true },
    _max: { createdAt: true },
  });
}
