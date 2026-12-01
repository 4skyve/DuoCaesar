import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

async function isAdmin() { const session = await getSession(); return session?.role === "admin"; }

export async function GET() {
  const items = await prisma.footerNavigationItem.findMany({ orderBy: { order: "asc" } });
  return NextResponse.json(items);
}
export async function POST(req: Request) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const item = await prisma.footerNavigationItem.create({ data: body });
  return NextResponse.json(item, { status: 201 });
}
export async function PUT(req: Request) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id, ...data } = await req.json();
  if (!id) return NextResponse.json({ error: "ID wajib diisi" }, { status: 400 });
  return NextResponse.json(await prisma.footerNavigationItem.update({ where: { id }, data }));
}
export async function DELETE(req: Request) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID wajib diisi" }, { status: 400 });
  await prisma.footerNavigationItem.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
