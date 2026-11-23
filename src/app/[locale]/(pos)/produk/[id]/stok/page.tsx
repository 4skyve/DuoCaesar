import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { getProductById } from "@/actions/product";
import { getStockMovements, getProductHistory } from "@/actions/stock";
import { getSession } from "@/lib/auth";

const typeStyle: Record<string, string> = {
  manual: "bg-neutral-100 text-neutral-600",
  transaction: "bg-primary-50 text-primary-700",
  return: "bg-secondary-50 text-secondary-700",
  cancellation: "bg-red-50 text-red-600",
  adjustment: "bg-tertiary-100 text-secondary-700",
  purchase: "bg-green-50 text-green-700",
  purchase_return: "bg-red-50 text-red-700",
};

function TypeIcon({ type }: { type: string }) {
  const common = {
    width: 14,
    height: 14,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (type) {
    case "transaction":
      return (
        <svg {...common}>
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
          <path d="M3 6h18" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      );
    case "return":
      return (
        <svg {...common}>
          <path d="M3 7v6h6" />
          <path d="M3 13a9 9 0 1 0 3-7.7L3 7" />
        </svg>
      );
    case "cancellation":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" />
          <path d="m15 9-6 6M9 9l6 6" />
        </svg>
      );
    case "adjustment":
      return (
        <svg {...common}>
          <path d="M4 21v-7M4 10V3M12 21v-11M12 6V3M20 21v-5M20 12V3" />
          <path d="M1 14h6M9 8h6M17 16h6" />
        </svg>
      );
    case "purchase":
      return (
        <svg {...common}>
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
          <path d="M3 6h18" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      );
    case "purchase_return":
      return (
        <svg {...common}>
          <path d="M3 7v6h6" />
          <path d="M3 13a9 9 0 1 0 3-7.7L3 7" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1-1 1 1-4Z" />
        </svg>
      );
  }
}

export default async function ProductStockPage({
  params,
}: {
  params: Promise<{
    locale: string;
    id: string;
  }>;
}) {
  const { locale, id } = await params;

  const session = await getSession();

  if (!session) {
    redirect(`/${locale}/login`);
  }

  const isAdmin = session.role === "admin";

  const [product, history] = await Promise.all([
    getProductById(id),
    getProductHistory(id),
  ]);

  if (!product) {
    notFound();
  }

  const stockLevel =
    product.stock <= 0 ? "empty" : product.stock <= 10 ? "low" : "ok";

  const typeLabels: Record<string, string> = {
    manual: "Manual",
    transaction: "Transaksi",
    return: "Retur",
    cancellation: "Pembatalan",
    adjustment: "Penyesuaian",
    purchase: "Pembelian",
    purchase_return: "Retur Pembelian",
  };

  // Build unified history from purchases and sales
  const historyItems = [
    ...history.purchases.map((p) => ({
      type: p.status === "cancelled" ? "purchase_return" : "purchase",
      transactionNumber: p.purchaseNumber,
      supplier: p.supplier.name,
      items: p.items.map((i) => ({
        qty: i.qty,
        expiredDate: i.expiredDate,
        batch: i.batch,
      })),
      createdAt: p.createdAt,
      source: "purchase" as const,
    })),
    ...history.sales.map((t) => ({
      type: t.status === "returned" ? "return" : "transaction",
      transactionNumber: t.transactionNumber,
      supplier: null,
      items: t.items.map((i) => ({
        qty: i.qty,
        expiredDate: i.batch?.expiredDate,
        batch: i.batch,
      })),
      createdAt: t.createdAt,
      source: "transaction" as const,
    })),
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  return (
    <div className="max-w-2xl space-y-4">
      {/* HEADER */}
      <div>
        <Link
          href={`/${locale}/produk`}
          className="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-primary-700"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
          Kembali ke Produk
        </Link>

        <div className="flex items-center justify-between gap-3 mt-3 flex-wrap">
          <h1 className="text-xl font-bold text-primary-800">
            {product.name}
          </h1>

          <div
            className={`flex items-center gap-2 rounded-lg px-3.5 py-2 ${
              stockLevel === "empty"
                ? "bg-red-50"
                : stockLevel === "low"
                ? "bg-orange-50"
                : "bg-primary-50"
            }`}
          >
            <span
              className={`text-lg font-bold ${
                stockLevel === "empty"
                  ? "text-red-600"
                  : stockLevel === "low"
                  ? "text-orange-600"
                  : "text-primary-700"
              }`}
            >
              {product.stock}
            </span>
            <span className="text-xs text-neutral-500">
              {product.unit} · Stok Saat Ini
            </span>
          </div>
        </div>
      </div>

      {/* READ-ONLY BANNER FOR KASIR */}
      {!isAdmin && (
        <div className="flex items-center gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-amber-600 shrink-0"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4M12 16h.01" />
          </svg>
          <p className="text-sm text-amber-700">
            <span className="font-medium">Read Only</span> — Stok hanya berubah melalui transaksi pembelian & penjualan
          </p>
        </div>
      )}

      {/* BATCH SUMMARY */}
      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-neutral-100">
          <h2 className="font-semibold text-sm text-primary-800">
            Batch Stok
          </h2>
        </div>

        <div className="divide-y divide-neutral-100">
          {product.batches.length === 0 && (
            <p className="px-4 py-8 text-center text-sm text-neutral-400">
              Belum ada batch stok. Stok akan bertambah setelah ada transaksi pembelian.
            </p>
          )}

          {product.batches.map((batch) => (
            <div key={batch.id} className="px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                    batch.expiredDate && batch.expiredDate < new Date()
                      ? "bg-red-100 text-red-700"
                      : "bg-green-100 text-green-700"
                  }`}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                </div>
                <div>
                  <div className="text-sm text-primary-800">
                    Batch {batch.purchaseItem ? `#${batch.purchaseItem.id.slice(-6)}` : "(Lama)"}
                  </div>
                  <div className="text-xs text-neutral-400">
                    {batch.expiredDate
                      ? `Expired: ${batch.expiredDate.toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}`
                      : "Tanpa tanggal expired"}
                  </div>
                </div>
              </div>

              <div
                className={`text-sm font-semibold shrink-0 ${
                  batch.qty <= 0
                    ? "text-red-500"
                    : batch.qty <= 10
                    ? "text-orange-500"
                    : "text-neutral-700"
                }`}
              >
                {batch.qty} tersisa
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* HISTORY */}
      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-neutral-100 flex items-center justify-between">
          <h2 className="font-semibold text-sm text-primary-800">
            Riwayat Stok
          </h2>

          {historyItems.length > 0 && (
            <span className="text-xs text-neutral-400">
              {historyItems.length} riwayat
            </span>
          )}
        </div>

        <div className="divide-y divide-neutral-100">
          {historyItems.length === 0 && (
            <p className="px-4 py-8 text-center text-sm text-neutral-400">
              Belum ada riwayat transaksi untuk produk ini.
            </p>
          )}

          {historyItems.map((item, idx) => (
            <div key={idx} className="px-4 py-3">
              <div className="flex items-center gap-3 mb-2">
                <div
                  className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                    typeStyle[item.type] ?? typeStyle.manual
                  }`}
                >
                  <TypeIcon type={item.type} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm text-primary-800">
                    {new Date(item.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                    <span className="text-xs text-neutral-500">
                      {typeLabels[item.type] ?? item.type}
                    </span>
                    {item.transactionNumber && (
                      <Link
                        href={`/${locale}/pembelian/riwayat`}
                        className="text-xs text-primary-700 hover:underline"
                      >
                        · {item.transactionNumber}
                      </Link>
                    )}
                    {item.supplier && (
                      <span className="text-xs text-neutral-400">
                        · {item.supplier}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="ml-11 space-y-1.5">
                {item.items.map((i, subIdx) => (
                  <div key={subIdx} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-neutral-600">
                        {i.qty} {product.unit}
                      </span>
                      {i.expiredDate && (
                        <span className="text-neutral-400">
                          · Exp: {new Date(i.expiredDate).toLocaleDateString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            year: "2-digit",
                          })}
                        </span>
                      )}
                      {i.batch && i.batch.qty <= 0 && (
                        <span className="text-red-400 line-through">
                          Batch habis
                        </span>
                      )}
                    </div>
                    {i.batch && i.batch.qty > 0 && (
                      <span className="text-neutral-500">
                        {i.batch.qty} tersisa
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}