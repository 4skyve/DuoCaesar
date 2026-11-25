import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { deleteMedia as deleteMediaAction } from "@/actions/cms";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!id) {
      return NextResponse.json({ error: "ID required" }, { status: 400 });
    }

    const media = await prisma.media.findUnique({ where: { id } });
    if (!media) {
      return NextResponse.json({ error: "Media not found" }, { status: 404 });
    }

    const settings = await prisma.storeSetting.findFirst();
    const usedFields = ["heroImage", "aboutImage", "logoUrl", "faviconUrl"];
    const isUsed = settings && usedFields.some((f) => {
      const val = (settings as any)[f];
      return typeof val === "string" && val === media.url;
    });

    if (isUsed) {
      return NextResponse.json(
        { error: "Media sedang digunakan di halaman website. Lepaskan dulu dari editor sebelum menghapus." },
        { status: 409 }
      );
    }

    await deleteMediaAction("id", id);

    revalidatePath("/cms/media-library");
    revalidatePath("/");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete media error:", error);
    return NextResponse.json(
      { error: "Failed to delete media" },
      { status: 500 }
    );
  }
}
