import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const url = new URL(req.url);
  const limit = Math.min(Math.max(Number(url.searchParams.get("limit") || 4), 1), 12);
  const products = await prisma.product.findMany({
    where: { status: "active" },
    take: limit,
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, imageUrl: true, unit: true, price: true, category: { select: { name: true } } },
  });
  return NextResponse.json({ products, viewAllLabelId: "Lihat Semua Produk", viewAllLabelEn: "View All Products" });
}
