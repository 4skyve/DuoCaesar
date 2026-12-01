import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

async function isAdmin() { const session = await getSession(); return session?.role === "admin"; }

export async function GET() { return NextResponse.json(await prisma.socialMedia.findMany({ orderBy: { order: "asc" } })); }
export async function POST(req: Request) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await prisma.socialMedia.create({ data: await req.json() }), { status: 201 });
}
export async function PUT(req: Request) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id, ...data } = await req.json();
  if (!id) return NextResponse.json({ error: "ID wajib diisi" }, { status: 400 });
  return NextResponse.json(await prisma.socialMedia.update({ where: { id }, data }));
}
export async function DELETE(req: Request) {
  if (!await isAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID wajib diisi" }, { status: 400 });
  await prisma.socialMedia.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
