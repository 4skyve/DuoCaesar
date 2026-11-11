import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getSession } from "@/lib/auth";
import { getPurchaseById } from "@/actions/purchase";
import { ArrowLeft } from "lucide-react";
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
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href={`/${locale}/pembelian/riwayat`}
              className="p-2 hover:bg-neutral-100 rounded-xl transition text-neutral-400 hover:text-primary-600"
            >
              <ArrowLeft width={20} height={20} />
            </Link>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
                <span>Pembelian</span>
                <span>•</span>
                <span>Detail Transaksi</span>
              </div>
              <h1 className="text-3xl font-extrabold text-primary-900 tracking-tight">{purchase.purchaseNumber}</h1>
              <div className="text-sm font-medium text-neutral-500">
                Dibuat pada {new Date(purchase.createdAt).toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' })}
              </div>
            </div>
          </div>
        </div>

        {/* Purchase Detail */}
        <PurchaseDetail purchase={purchase} locale={locale} />
      </div>
    </div>
  );
}
