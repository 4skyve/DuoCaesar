import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

// GET current footer settings (brand, subtitle, contact, etc.)
export async function GET() {
  const settings = await prisma.storeSetting.findFirst();
  return NextResponse.json(settings);
}

// UPDATE footer settings – admin only
export async function PUT(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const first = await prisma.storeSetting.findFirst();
  if (!first) {
    await prisma.storeSetting.create({ data: body });
  } else {
    await prisma.storeSetting.update({ where: { id: first.id }, data: body });
  }
  return NextResponse.json({ success: true });
}
