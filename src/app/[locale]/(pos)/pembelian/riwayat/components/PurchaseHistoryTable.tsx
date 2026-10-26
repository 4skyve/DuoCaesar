"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye, Trash2, RotateCcw } from "lucide-react";
import { cancelPurchase } from "@/actions/purchase";

interface Purchase {
  id: string;
  purchaseNumber: string;
  supplier: { name: string; type: string };
  total: number;
  createdAt: Date;
  status: string;
}

interface PurchaseHistoryTableProps {
  purchases: { items: Purchase[]; total: number; page: number; perPage: number; totalPages: number };
  locale: string;
}

export default function PurchaseHistoryTable({ purchases, locale }: PurchaseHistoryTableProps) {
  const [isRefunding, setIsRefunding] = useState<string | null>(null);

  function formatRupiah(amount: number) {
    return new Intl.NumberFormat("id-ID").format(amount);
  }

  function formatDate(date: Date) {
    return new Date(date).toLocaleString("id-ID");
  }

  async function handleRefund(id: string) {
    if (!confirm("Apakah Anda yakin ingin meretur pembelian ini?")) return;

    setIsRefunding(id);
    try {
      await cancelPurchase(locale, id);
      window.location.reload();
    } catch (err) {
      alert("Gagal meretur pembelian");
      setIsRefunding(null);
    }
  }

  if (purchases.items.length === 0) {
    return (
      <div className="bg-white border border-neutral-200 rounded-xl p-8 text-center text-neutral-400">
        Belum ada riwayat pembelian
      </div>
    );
  }

  return (
    <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50 border-b border-neutral-200">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-neutral-600">No. PO</th>
              <th className="px-4 py-3 text-left font-medium text-neutral-600">Supplier</th>
              <th className="px-4 py-3 text-left font-medium text-neutral-600">Tanggal</th>
              <th className="px-4 py-3 text-right font-medium text-neutral-600">Total</th>
              <th className="px-4 py-3 text-center font-medium text-neutral-600">Status</th>
              <th className="px-4 py-3 text-center font-medium text-neutral-600">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {purchases.items.map((purchase) => (
              <tr key={purchase.id} className="border-b border-neutral-100 hover:bg-neutral-50">
                <td className="px-4 py-3 font-medium text-primary-800">{purchase.purchaseNumber}</td>
                <td className="px-4 py-3">
                  <div className="text-primary-800">{purchase.supplier.name}</div>
                  <div className="text-xs text-neutral-500">{purchase.supplier.type}</div>
                </td>
                <td className="px-4 py-3 text-neutral-700">{formatDate(purchase.createdAt)}</td>
                <td className="px-4 py-3 text-right font-semibold text-primary-700">
                  Rp {formatRupiah(purchase.total)}
                </td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={`inline-block px-2.5 py-1 rounded text-xs font-medium ${
                      purchase.status === "completed"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {purchase.status === "completed" ? "Aktif" : "Dibatalkan"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-center gap-1">
                    <Link
                      href={`/${locale}/pembelian/riwayat/${purchase.id}`}
                      className="p-1.5 text-neutral-600 hover:bg-neutral-100 rounded transition"
                      title="Lihat Detail"
                    >
                      <Eye width={16} height={16} />
                    </Link>
                    {purchase.status === "completed" && (
                      <button
                        onClick={() => handleRefund(purchase.id)}
                        disabled={isRefunding === purchase.id}
                        className="p-1.5 text-orange-600 hover:bg-orange-50 rounded transition disabled:opacity-50"
                        title="Retur ke Supplier"
                      >
                        <RotateCcw width={16} height={16} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {purchases.totalPages > 1 && (
        <div className="px-4 py-4 border-t border-neutral-200 flex items-center justify-between text-xs text-neutral-600">
          <div>
            Halaman {purchases.page} dari {purchases.totalPages}
          </div>
          <div className="flex gap-1">
            {purchases.page > 1 && (
              <Link
                href={`?page=${purchases.page - 1}`}
                className="px-3 py-1 border border-neutral-200 rounded hover:bg-neutral-50"
              >
                Sebelumnya
              </Link>
            )}
            {purchases.page < purchases.totalPages && (
              <Link
                href={`?page=${purchases.page + 1}`}
                className="px-3 py-1 border border-neutral-200 rounded hover:bg-neutral-50"
              >
                Berikutnya
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
