import { getTranslations } from "next-intl/server";
import { getSession } from "@/lib/auth";
import { getAllProducts } from "@/actions/product";
import { getActiveSuppliers } from "@/actions/supplier";
import { getCategories } from "@/actions/product";
import PurchaseForm from "./PurchaseForm";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ClipboardList, Clock } from "lucide-react";
import PageHeader from "@/components/pos/PageHeader";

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

  const [suppliers, products, categoriesResult] = await Promise.all([
    getActiveSuppliers(),
    getAllProducts({ perPage: 500 }),
    getCategories(),
  ]);

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <PageHeader
          title={t("title")}
          subtitle={t("subtitle")}
          icon={
            <ClipboardList className="w-7 h-7 text-[#182235]" />
          }
          action={
            <Link
              href={`/${locale}/pembelian/riwayat`}
              className="flex items-center gap-2 px-4 py-2.5 border border-neutral-300 rounded-lg text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition"
            >
              <Clock width={18} height={18} />
              Riwayat Pembelian
            </Link>
          }
        />

        <PurchaseForm
          locale={locale}
          suppliers={suppliers}
          categories={categoriesResult.items}
          products={products.items}
        />
      </div>
    </div>
  );
}
