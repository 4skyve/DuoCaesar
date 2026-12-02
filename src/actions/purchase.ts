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
export async function getPurchases(opts: { 
  page?: number; 
  perPage?: number; 
  supplierId?: string; 
  startDate?: string; 
  endDate?: string;
  status?: string;
  q?: string;
  sort?: string;
}) {
  const page = opts.page ?? 1;
  const perPage = opts.perPage ?? 20;
  const session = await getSession();
  if (!session) throw new Error("UNAUTHENTICATED");

  const where: any = {};
  if (opts.supplierId) where.supplierId = opts.supplierId;
  if (opts.status && opts.status !== "Semua Status") {
    where.status = opts.status === "Aktif" ? "completed" : "cancelled";
  }
  
  if (opts.startDate || opts.endDate) {
    where.createdAt = {};
    if (opts.startDate) where.createdAt.gte = new Date(opts.startDate);
    if (opts.endDate) {
      const end = new Date(opts.endDate);
      end.setHours(23, 59, 59, 999);
      where.createdAt.lte = end;
    }
  }

  if (opts.q) {
    where.OR = [
      { purchaseNumber: { contains: opts.q, mode: "insensitive" } },
      { supplier: { name: { contains: opts.q, mode: "insensitive" } } },
    ];
  }

  const sort = opts.sort ?? "date-desc";
  const orderBy: any =
    sort === "date-asc" ? { createdAt: "asc" }
    : sort === "total-desc" ? { total: "desc" }
    : sort === "total-asc" ? { total: "asc" }
    : { createdAt: "desc" };

  const [items, total, stats] = await Promise.all([
    prisma.purchase.findMany({
      where,
      include: {
        supplier: true,
        user: true,
        items: {
          include: { 
            product: true,
            returnItems: true,
          },
        },
      },
      orderBy,
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.purchase.count({ where }),
    getPurchasesStats(where, !opts.startDate && !opts.endDate)
  ]);

  return { items, total, page, perPage, totalPages: Math.max(1, Math.ceil(total / perPage)), stats };
}

async function getPurchasesStats(whereFilter: any, useMonthlyContext: boolean) {
  const now = new Date();
  // If global (no filter), use standard month-to-date logic
  // If filtered, stats should match the filter context or return default empty
  const startOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

  // Stats filter context: If global, restricted to current month. 
  // If filtered, we respect the user's date range.
  const statsWhere = useMonthlyContext ? { ...whereFilter, createdAt: { gte: startOfCurrentMonth } } : whereFilter;
  const activeWhere = { ...statsWhere, status: "completed" };
  const cancelledWhere = { ...statsWhere, status: "cancelled" };

  const [completedPurchases, lastMonth, activeCount, cancelledCount, returnedSum, returnedCount] = await Promise.all([
    prisma.purchase.aggregate({
      where: activeWhere,
      _sum: { total: true },
    }),
    prisma.purchase.aggregate({
      where: { status: "completed", createdAt: { gte: startOfLastMonth, lte: endOfLastMonth } },
      _sum: { total: true },
    }),
    prisma.purchase.count({ where: activeWhere }),
    prisma.purchase.count({ where: cancelledWhere }),
    prisma.purchaseReturn.aggregate({
      where: { purchaseItem: { purchase: activeWhere } },
      _sum: { nominalValue: true },
    }),
    prisma.purchaseReturn.groupBy({
      by: ['purchaseItemId'],
      where: { purchaseItem: { purchase: activeWhere } },
    }),
  ]);

  const grossTotal = completedPurchases._sum.total || 0;
  const totalReturnedNominal = returnedSum._sum.nominalValue || 0;
  const netTotal = Math.max(0, grossTotal - totalReturnedNominal);

  const lastTotal = lastMonth._sum.total || 0;
  let percentageChange = 0;
  if (lastTotal > 0) {
    percentageChange = ((netTotal - lastTotal) / lastTotal) * 100;
  }

  return {
    currentMonthTotal: netTotal,
    percentageChange: Math.round(percentageChange * 10) / 10,
    activeCount,
    cancelledCount,
    returnedPOCount: returnedCount.length,
    totalReturnedNominal,
  };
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
        include: { 
          product: true,
          returnItems: true,
        },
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
      expiredDate?: string;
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
      expiredDate: item.expiredDate ? new Date(item.expiredDate) : null,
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
      include: {
        items: true
      }
    });

    // Create StockBatch and StockMovement for each item
    for (const item of purchaseData.items) {
      const batch = await tx.stockBatch.create({
        data: {
          productId: item.productId,
          purchaseItemId: item.id,
          qty: item.qty,
          initialQty: item.qty,
          expiredDate: item.expiredDate,
        }
      });

      await tx.stockMovement.create({
        data: {
          productId: item.productId,
          stockBatchId: batch.id,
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
    for (const item of purchase.items) {
      // Calculate nominal per item (harga satuan setelah diskon × qty)
      let effectivePrice = item.purchasePrice;
      if (item.discountType === "percentage") {
        effectivePrice = item.purchasePrice * (1 - item.discountValue / 100);
      } else if (item.discountType === "nominal") {
        effectivePrice = Math.max(0, item.purchasePrice - (item.discountValue / item.qty));
      }
      const nominal = Math.round(effectivePrice * item.qty);

      // Create PurchaseReturn record for audit trail
      await tx.purchaseReturn.create({
        data: {
          purchaseItemId: item.id,
          qty: item.qty,
          reason: "Retur total — seluruh pembelian dibatalkan",
          nominalValue: nominal,
        },
      });

      // Create stock movement with batch info if available
      const batchId = (item as any).batchId || (item as any).batch?.id;
      if (batchId) {
        await tx.stockBatch.update({
          where: { id: batchId },
          data: { qty: { increment: item.qty } },
        });

        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            stockBatchId: batchId,
            createdBy: session.userId,
            qty: -item.qty,
            type: "purchase_return",
            note: `Retur pembelian ${purchase.purchaseNumber}`,
          },
        });
      } else {
        // Fallback for old purchases without batch info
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

/* Partial return of purchase items */
export async function returnPurchaseItems(
  locale: string,
  purchaseId: string,
  returns: { purchaseItemId: string; qty: number; reason?: string }[]
) {
  const session = await getSession();
  if (!session || session.role !== "admin") throw new Error("FORBIDDEN");

  if (returns.length === 0) throw new Error("NO_ITEMS_TO_RETURN");

  // Validate purchase exists and is completed
  const purchase = await prisma.purchase.findUnique({
    where: { id: purchaseId },
    include: { items: { include: { returnItems: true } } },
  });

  if (!purchase || purchase.status !== "completed") {
    throw new Error("INVALID_PURCHASE_STATUS");
  }

  // Validate each return item
  for (const ret of returns) {
    const item = purchase.items.find((i) => i.id === ret.purchaseItemId);
    if (!item) throw new Error("PURCHASE_ITEM_NOT_FOUND");

    // Calculate total returned qty for this item
    const totalReturned = item.returnItems.reduce((sum, r) => sum + r.qty, 0);
    const availableQty = item.qty - totalReturned;

    if (ret.qty <= 0 || ret.qty > availableQty) {
      throw new Error(`INVALID_RETURN_QTY: max ${availableQty}`);
    }
  }

  // Process returns in transaction
  await prisma.$transaction(async (tx) => {
    for (const ret of returns) {
      const item = purchase.items.find((i) => i.id === ret.purchaseItemId)!;

      // Create return record
      const nominal = item.purchasePrice * ret.qty;
      await tx.purchaseReturn.create({
        data: {
          purchaseItemId: ret.purchaseItemId,
          qty: ret.qty,
          reason: ret.reason,
          nominalValue: nominal,
        },
      });

      // Create stock movement with batch info if available
      const batchId = (item as any).batchId || (item as any).batch?.id;
      if (batchId) {
        await tx.stockBatch.update({
          where: { id: batchId },
          data: { qty: { decrement: ret.qty } },
        });

        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            stockBatchId: batchId,
            createdBy: session.userId,
            qty: -ret.qty,
            type: "purchase_return",
            note: `Retur parsial ${purchase.purchaseNumber}: ${ret.reason || "Tidak layak"}`,
          },
        });
      } else {
        // Fallback for old purchases without batch info
        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            createdBy: session.userId,
            qty: -ret.qty,
            type: "purchase_return",
            note: `Retur parsial ${purchase.purchaseNumber}: ${ret.reason || "Tidak layak"}`,
          },
        });
      }
    }
  });

  revalidatePath(`/${locale}/pembelian/riwayat`);
  revalidatePath(`/${locale}/pembelian/riwayat/${purchaseId}`);
  revalidatePath(`/${locale}/dashboard`);
  revalidatePath(`/${locale}/produk`);
}
