import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { getCategories } from "@/actions/product";
import { getSession } from "@/lib/auth";
import PageHeader from "@/components/pos/PageHeader";
import { PackagePlus } from "lucide-react";

import ProductForm from "./ProductForm";

export default async function NewProductPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  const session = await getSession();

  if (!session) {
    redirect(`/${locale}/login`);
  }

  if (session.role !== "admin") {
    redirect(`/${locale}/produk`);
  }

  const t = await getTranslations({
    locale,
    namespace: "produk",
  });

  const categories = (await getCategories()).items;

  return (
    <div className="w-full">
      <PageHeader
        title={t("addProduct")}
        subtitle={t("addProductDesc")}
        icon={<PackagePlus className="w-7 h-7 text-[#182235]" />}
      />

      <div className="mt-5">
        <ProductForm
          locale={locale}
          categories={categories}
        />
      </div>
    </div>
  );
}