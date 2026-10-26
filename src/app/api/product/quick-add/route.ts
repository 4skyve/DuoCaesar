import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    }

    const body = await req.json();
    const { name, categoryId, unit, price } = body;

    if (!name || !categoryId || !unit || !price) {
      return NextResponse.json({ error: "MISSING_FIELDS" }, { status: 400 });
    }

    const product = await prisma.product.create({
      data: {
        name,
        categoryId,
        unit,
        price: parseInt(price),
        stock: 0,
        status: "active",
      },
    });

    return NextResponse.json({
      id: product.id,
      name: product.name,
      price: product.price,
      unit: product.unit,
    });
  } catch (error) {
    console.error("Quick add product error:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}
