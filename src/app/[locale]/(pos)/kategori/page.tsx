import { getTranslations } from "next-intl/server";
import { getCategories } from "@/actions/product";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import CategoryManager from "./CategoryManager";

export default async function KategoriPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; sort?: string; page?: string }>;
}) {
  const { locale } = await params;
  const { q, sort, page } = await searchParams;

  const session = await getSession();
  if (!session) redirect(`/${locale}/login`);

  const isAdmin = session.role === "admin";

  const t = await getTranslations({
    locale,
    namespace: "kategori",
  });

  const result = await getCategories({
    q,
    sort,
    page: Number(page) || 1,
  });

  return (
    <div className="min-h-full">
      <CategoryManager
        locale={locale}
        categories={result.items}
        total={result.total}
        page={result.page}
        totalPages={result.totalPages}
        isAdmin={isAdmin}
      />
    </div>
  );
}