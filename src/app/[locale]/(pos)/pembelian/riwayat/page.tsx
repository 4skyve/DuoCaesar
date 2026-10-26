import { getTranslations } from "next-intl/server";
import { getSession } from "@/lib/auth";
import { getPurchases } from "@/actions/purchase";
import { redirect } from "next/navigation";
import Link from "next/link";
import PurchaseHistoryTable from "./components/PurchaseHistoryTable";

export default async function RiwayatPembelianPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<{ page?: string }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  const session = await getSession();

  if (!session) {
    redirect(`/${locale}/login`);
  }

  if (session.role !== "admin") {
    redirect(`/${locale}/dashboard`);
  }

  const t = await getTranslations({ locale, namespace: "pembelian" });
  const page = parseInt(sp?.page || "1");

  const purchases = await getPurchases({ page, perPage: 20 });

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-primary-800">{t("historyTitle")}</h1>
          <p className="text-neutral-600">{t("historySubtitle")}</p>
        </div>

        <PurchaseHistoryTable
          purchases={purchases}
          locale={locale}
        />
      </div>
    </div>
  );
}
