"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import type { SupplierType } from "@prisma/client";

/* Get all suppliers */
export async function getSuppliers() {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHENTICATED");

  return prisma.supplier.findMany({
    orderBy: { name: "asc" },
  });
}

/* Get supplier by ID */
export async function getSupplierById(id: string) {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHENTICATED");

  return prisma.supplier.findUnique({
    where: { id },
    include: {
      purchases: {
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });
}

/* Create supplier */
export async function createSupplier(
  data: {
    name: string;
    type: SupplierType;
    phone?: string;
    address?: string;
  }
) {
  const session = await getSession();
  if (!session || session.role !== "admin") throw new Error("FORBIDDEN");

  const supplier = await prisma.supplier.create({
    data: {
      name: data.name,
      type: data.type,
      phone: data.phone || null,
      address: data.address || null,
    },
  });

  revalidatePath("/pembelian");
  return supplier;
}

/* Update supplier */
export async function updateSupplier(
  id: string,
  data: {
    name?: string;
    type?: SupplierType;
    phone?: string;
    address?: string;
  }
) {
  const session = await getSession();
  if (!session || session.role !== "admin") throw new Error("FORBIDDEN");

  const supplier = await prisma.supplier.update({
    where: { id },
    data: {
      name: data.name,
      type: data.type,
      phone: data.phone || null,
      address: data.address || null,
    },
  });

  revalidatePath("/pembelian");
  return supplier;
}

/* Delete supplier */
export async function deleteSupplier(id: string) {
  const session = await getSession();
  if (!session || session.role !== "admin") throw new Error("FORBIDDEN");

  // Check if supplier has purchases
  const purchaseCount = await prisma.purchase.count({
    where: { supplierId: id },
  });

  if (purchaseCount > 0) {
    throw new Error("SUPPLIER_HAS_PURCHASES");
  }

  await prisma.supplier.delete({ where: { id } });

  revalidatePath("/pembelian");
}
