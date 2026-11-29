"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import type { SupplierType } from "@prisma/client";

/* Get all suppliers for management */
export async function getSuppliers() {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHENTICATED");

  return prisma.supplier.findMany({ orderBy: { name: "asc" } });
}

/* Get active suppliers for purchase forms */
export async function getActiveSuppliers() {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHENTICATED");

  return prisma.supplier.findMany({
    where: { isActive: true },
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

/* Deactivate supplier */
export async function deactivateSupplier(id: string) {
  const session = await getSession();
  if (!session || session.role !== "admin") throw new Error("FORBIDDEN");

  await prisma.supplier.update({
    where: { id },
    data: { isActive: false },
  });

  revalidatePath("/pembelian");
}

/* Reactivate supplier */
export async function activateSupplier(id: string) {
  const session = await getSession();
  if (!session || session.role !== "admin") throw new Error("FORBIDDEN");

  await prisma.supplier.update({
    where: { id },
    data: { isActive: true },
  });

  revalidatePath("/pembelian");
}
