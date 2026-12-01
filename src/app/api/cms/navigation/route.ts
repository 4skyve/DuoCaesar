import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    let items = await prisma.navigation_items.findMany({
      orderBy: { order: "asc" },
    });

    if (items.length === 0) {
      // Seed default items
      const defaults = [
        { id: "nav-1", label_id: "Beranda", label_en: "Home", href: "/", order: 1, isActive: true },
        { id: "nav-2", label_id: "Produk", label_en: "Products", href: "/katalog", order: 2, isActive: true },
        { id: "nav-3", label_id: "FAQ", label_en: "FAQ", href: "/faq", order: 3, isActive: true },
        { id: "nav-4", label_id: "Tentang Kami", label_en: "About Us", href: "/tentang-kami", order: 4, isActive: true },
        { id: "nav-5", label_id: "Kontak", label_en: "Contact", href: "/kontak", order: 5, isActive: true },
      ];

      for (const item of defaults) {
        await prisma.navigation_items.create({ data: item });
      }
      items = await prisma.navigation_items.findMany({ orderBy: { order: "asc" } });
    }

    return NextResponse.json(items);
  } catch (error) {
    console.error("Failed to fetch navigation items:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { label_id, label_en, href, order, isActive } = body;

    const newItem = await prisma.navigation_items.create({
      data: {
        id: `nav-${Date.now()}`,
        label_id: label_id || "Menu",
        label_en: label_en || "Menu",
        href: href || "/",
        order: order || 0,
        isActive: isActive ?? true,
      },
    });

    return NextResponse.json({ success: true, item: newItem });
  } catch (error) {
    console.error("Failed to create navigation item:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { id, label_id, label_en, href, order, isActive } = body;

    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }

    const updated = await prisma.navigation_items.update({
      where: { id },
      data: {
        ...(label_id !== undefined && { label_id }),
        ...(label_en !== undefined && { label_en }),
        ...(href !== undefined && { href }),
        ...(order !== undefined && { order }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return NextResponse.json({ success: true, item: updated });
  } catch (error) {
    console.error("Failed to update navigation item:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }

    await prisma.navigation_items.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete navigation item:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
