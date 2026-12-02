import { notFound, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import {
  getCategories,
  getProductById,
} from "@/actions/product";

import { getSession } from "@/lib/auth";
import PageHeader from "@/components/pos/PageHeader";
import { PackageX } from "lucide-react";

import ProductForm from "../../baru/ProductForm";

export default async function EditProductPage({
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

  if (session.role !== "admin") {
    redirect(`/${locale}/produk`);
  }

  const [t, categoriesResult, product] =
    await Promise.all([
      getTranslations({
        locale,
        namespace: "produk",
      }),
      getCategories(),
      getProductById(id),
    ]);
  const categories = categoriesResult.items;

  if (!product) {
    notFound();
  }

  return (
    <div className="w-full">
      <PageHeader
        title={t("editProduct")}
        subtitle={t("editProductDesc")}
        icon={<PackageX className="w-7 h-7 text-[#182235]" />}
      />

      <div className="mt-5">
        <ProductForm
          locale={locale}
          categories={categories}
          product={product}
        />
      </div>
    </div>
  );
}