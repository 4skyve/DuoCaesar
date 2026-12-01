import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const all = searchParams.get("all") === "true";
    const categories = await prisma.fAQCategory.findMany({
      where: all ? {} : { isActive: true },
      orderBy: { order: "asc" },
      include: { faqs: { where: all ? {} : { isActive: true }, orderBy: { order: "asc" } } },
    });
    return NextResponse.json(categories);
  } catch {
    return NextResponse.json({ error: "Failed to fetch FAQ categories" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const data = await req.json();
    const category = await prisma.fAQCategory.create({
      data: { name: data.name, nameEn: data.nameEn, order: data.order || 0 },
    });
    return NextResponse.json({ success: true, category });
  } catch {
    return NextResponse.json({ error: "Failed to create FAQ category" }, { status: 500 });
  }
}
