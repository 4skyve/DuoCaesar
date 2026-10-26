import { getTranslations } from "next-intl/server";
import { getSession } from "@/lib/auth";
import { getAllProducts } from "@/actions/product";
import { getSuppliers } from "@/actions/supplier";
import { getCategories } from "@/actions/product";
import PurchaseForm from "./PurchaseForm";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Clock } from "lucide-react";

export default async function PembelianPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const session = await getSession();

  if (!session) {
    redirect(`/${locale}/login`);
  }

  // Only admin can access purchase transaction
  if (session.role !== "admin") {
    redirect(`/${locale}/dashboard`);
  }

  const t = await getTranslations({ locale, namespace: "pembelian" });

  const [suppliers, products, categories] = await Promise.all([
    getSuppliers(),
    getAllProducts({ perPage: 500 }),
    getCategories(),
  ]);

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-primary-800">{t("title")}</h1>
            <p className="text-neutral-600">{t("subtitle")}</p>
          </div>
          <Link
            href={`/${locale}/pembelian/riwayat`}
            className="flex items-center gap-2 px-4 py-2.5 border border-neutral-300 rounded-lg text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition"
          >
            <Clock width={18} height={18} />
            Riwayat Pembelian
          </Link>
        </div>

        <PurchaseForm
          locale={locale}
          suppliers={suppliers}
          categories={categories}
          products={products.items}
        />
      </div>
    </div>
  );
}
