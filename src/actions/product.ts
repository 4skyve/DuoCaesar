"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import type { ProductUnit } from "@prisma/client";

export async function getActiveProducts(search?: string) {
  const products = await prisma.product.findMany({
    where: {
      status: "active",
      ...(search
        ? {
            name: { contains: search },
          }
        : {}),
    },
    include: {
      category: true,
      batches: {
        include: {
          purchaseItem: {
            include: { purchase: { include: { supplier: true } } },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 100,
  });

  return products.map((product) => ({
    ...product,
    stock: product.batches.reduce((sum, batch) => sum + batch.qty, 0),
  }));
}

export async function getAllProducts(opts?: {
  page?: number;
  perPage?: number;
  sort?: string;
  categoryId?: string;
  q?: string;
}) {
  const page = opts?.page ?? 1;
  const perPage = opts?.perPage ?? 20;

  const [sortField, sortDir] = (
    opts?.sort ?? "createdAt-desc"
  ).split("-") as [string, "asc" | "desc"];

  const where = {
    ...(opts?.categoryId
      ? {
          categoryId: opts.categoryId,
        }
      : {}),
    ...(opts?.q
      ? {
          name: {
            contains: opts.q,
          },
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        category: true,
        batches: true,
      },
      orderBy: {
        [sortField]: sortDir,
      },
      skip: (page - 1) * perPage,
      take: perPage,
    }),

    prisma.product.count({
      where,
    }),
  ]);

  return {
    items: items.map((p) => ({
      ...p,
      stock: p.batches.reduce((sum, batch) => sum + batch.qty, 0),
    })),
    total,
    page,
    perPage,
    totalPages: Math.max(
      1,
      Math.ceil(total / perPage)
    ),
  };
}

export async function getCategories(opts?: {
  q?: string;
  sort?: string;
  page?: number;
  perPage?: number;
}) {
  const page = opts?.page ?? 1;
  const perPage = opts?.perPage ?? 100;

  const where: any = {};
  if (opts?.q) {
    where.name = { contains: opts.q, mode: "insensitive" };
  }

  const sort = opts?.sort ?? "name-asc";
  const orderBy: any =
    sort === "name-desc" ? { name: "desc" }
    : sort === "products-desc" ? { _count: { products: "desc" } }
    : sort === "products-asc" ? { _count: { products: "asc" } }
    : { name: "asc" };

  const [items, total] = await Promise.all([
    prisma.category.findMany({
      where,
      include: {
        _count: {
          select: {
            products: true,
          },
        },
        products: {
          select: {
            id: true,
            name: true,
            barcode: true,
            price: true,
            imageUrl: true,
            batches: true,
          },
          orderBy: {
            name: "asc",
          },
        },
      },
      orderBy,
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.category.count({ where }),
  ]);

  return {
    items: items.map((category) => ({
      ...category,
      products: category.products.map((product) => ({
        ...product,
        price: Number(product.price),
        stock: product.batches.reduce((sum, batch) => sum + batch.qty, 0),
      })),
    })),
    total,
    page,
    perPage,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

export async function createCategory(
  locale: string,
  name: string
) {
  const category = await prisma.category.create({
    data: {
      name,
    },
  });

  revalidatePath(`/${locale}/kategori`);
  
  return category;
}

export async function updateCategory(
  locale: string,
  id: string,
  name: string
) {
  await prisma.category.update({
    where: {
      id,
    },
    data: {
      name,
    },
  });

  revalidatePath(`/${locale}/kategori`);
}

export async function deleteCategory(
  locale: string,
  id: string
) {
  const count = await prisma.product.count({
    where: {
      categoryId: id,
    },
  });

  if (count > 0) {
    throw new Error("CATEGORY_HAS_PRODUCTS");
  }

  await prisma.category.delete({
    where: {
      id,
    },
  });

  revalidatePath(`/${locale}/kategori`);
}

type CreateProductInput = {
  name: string;
  categoryId: string;
  unit: ProductUnit;
  price: number;
  barcode?: string;
  description?: string;
  imageUrl?: string;
};

export async function createProduct(
  locale: string,
  input: CreateProductInput
) {
  await prisma.product.create({
    data: {
      name: input.name,
      categoryId: input.categoryId,
      unit: input.unit,
      price: input.price,
      barcode: input.barcode || null,
      description: input.description || null,
      imageUrl: input.imageUrl || null,
    },
  });

  revalidatePath(`/${locale}/produk`);
  revalidatePath(`/${locale}/katalog`);
}


export async function getProductById(id: string) {
  const product = await prisma.product.findUnique({
    where: {
      id,
    },
    include: {
      batches: {
        include: {
          purchaseItem: {
            select: {
              id: true,
            },
          },
        },
      },
    },
  });

  if (!product) return null;

  return {
    ...product,
    stock: product.batches.reduce(
      (sum, batch) => sum + batch.qty,
      0
    ),
  };
}


export async function updateProduct(
  locale: string,
  id: string,
  input: CreateProductInput
) {
  await prisma.product.update({
    where: {
      id,
    },
    data: {
      name: input.name,
      categoryId: input.categoryId,
      unit: input.unit,
      price: input.price,
      barcode: input.barcode || null,
      description: input.description || null,
      imageUrl: input.imageUrl || null,
    },
  });

  revalidatePath(`/${locale}/produk`);
  revalidatePath(`/${locale}/katalog`);
}

export async function toggleProductStatus(
  locale: string,
  id: string,
  status: "active" | "inactive"
) {
  await prisma.product.update({
    where: {
      id,
    },
    data: {
      status,
    },
  });

  revalidatePath(`/${locale}/produk`);
  revalidatePath(`/${locale}/katalog`);
}

export async function getTopSellingProducts(limit: number = 10) {
  const grouped = await prisma.transactionItem.groupBy({
    by: ["productId"],
    where: {
      transaction: {
        status: "completed",
      },
    },
    _sum: {
      qty: true,
    },
    orderBy: {
      _sum: {
        qty: "desc",
      },
    },
    take: limit,
  });

  if (grouped.length === 0) return [];

  const products = await prisma.product.findMany({
    where: {
      id: { in: grouped.map((g) => g.productId) },
    },
    select: { id: true, name: true },
  });
  const nameMap = new Map(products.map((p) => [p.id, p.name]));

  return grouped.map((g) => ({
    productId: g.productId,
    productName: nameMap.get(g.productId) ?? "",
    totalSold: g._sum.qty ?? 0,
  }));
}

export async function getLowInterestProducts(limit: number = 10) {
  const [grouped, products] = await Promise.all([
    prisma.transactionItem.groupBy({
      by: ["productId"],
      where: {
        transaction: {
          status: "completed",
        },
      },
      _sum: {
        qty: true,
      },
    }),
    prisma.product.findMany({
      select: { id: true, name: true },
    }),
  ]);

  const soldMap = new Map(
    grouped.map((g) => [g.productId, g._sum.qty ?? 0])
  );

  return products
    .map((p) => ({
      productId: p.id,
      productName: p.name,
      totalSold: soldMap.get(p.id) ?? 0,
    }))
    .sort((a, b) => a.totalSold - b.totalSold)
    .slice(0, limit);
}

export async function deleteProduct(
  locale: string,
  id: string
) {
  await prisma.$transaction([
    prisma.stockMovement.deleteMany({ where: { productId: id } }),
    prisma.transactionItem.deleteMany({ where: { productId: id } }),
    prisma.product.delete({ where: { id } }),
  ]);

  revalidatePath(`/${locale}/produk`);
  revalidatePath(`/${locale}/katalog`);
}