import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getSession } from "@/lib/auth";
import { getPurchaseById } from "@/actions/purchase";
import { ArrowLeft, Printer, RotateCcw } from "lucide-react";
import Link from "next/link";
import PurchaseDetail from "./components/PurchaseDetail";

interface PurchaseDetailPageProps {
  params: Promise<{ locale: string; id: string }>;
}

export default async function PurchaseDetailPage({ params }: PurchaseDetailPageProps) {
  const { locale, id } = await params;
  const session = await getSession();

  if (!session || session.role !== "admin") {
    notFound();
  }

  const purchase = await getPurchaseById(id);
  if (!purchase) {
    notFound();
  }

  const t = await getTranslations({ locale, namespace: "pembelian" });

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href={`/${locale}/pembelian/riwayat`}
              className="p-2 hover:bg-neutral-100 rounded-lg transition"
            >
              <ArrowLeft width={20} height={20} />
            </Link>
            <div className="space-y-1">
              <h1 className="text-2xl font-bold text-primary-800">{purchase.purchaseNumber}</h1>
              <div className="text-sm text-neutral-600">
                {t("historyDetailTitle")} • {new Date(purchase.createdAt).toLocaleDateString("id-ID")}
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              className="px-4 py-2.5 border border-neutral-300 text-neutral-700 rounded-lg hover:bg-neutral-50 transition flex items-center gap-2 text-sm font-medium"
            >
              <Printer width={16} height={16} />
              Cetak
            </button>
            {purchase.status === "completed" && (
              <button
                type="button"
                className="px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center gap-2 text-sm font-medium"
              >
                <RotateCcw width={16} height={16} />
                Retur ke Supplier
              </button>
            )}
          </div>
        </div>

        {/* Purchase Detail */}
        <PurchaseDetail purchase={purchase} locale={locale} />
      </div>
    </div>
  );
}
