import { prisma } from "@/lib/prisma";
import * as XLSX from "xlsx";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ format: string }> }
) {
  const { format } = await context.params;
  const searchParams = request.nextUrl.searchParams;
  
  // Ambil data (sesuaikan dengan logic filter di page.tsx)
  const transactions = await prisma.transaction.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: { select: { username: true } }, items: { include: { product: true } } }
  });

  if (format === "excel") {
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(transactions.map(t => ({
      "No Transaksi": t.transactionNumber,
      "Kasir": t.user?.username || "-",
      "Total": t.total,
      "Tanggal": t.createdAt.toISOString()
    })));
    XLSX.utils.book_append_sheet(workbook, worksheet, "Riwayat");
    const buffer = XLSX.write(workbook, { bookType: "xlsx", type: "buffer" });
    
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": "attachment; filename=riwayat_transaksi.xlsx"
      }
    });
  }

  // Tambahkan handling PDF di sini (bisa pakai puppeteer atau library lain)
  return NextResponse.json({ error: "Format tidak didukung" }, { status: 400 });
}
