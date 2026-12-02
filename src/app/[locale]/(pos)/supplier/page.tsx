import { getSuppliers } from "@/actions/supplier";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import SupplierManager from "./SupplierManager";
import PageHeader from "@/components/pos/PageHeader";
import { Truck } from "lucide-react";
import { getTranslations } from "next-intl/server";

export default async function SupplierPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; type?: string }>;
}) {
  const { locale } = await params;
  const { q, type } = await searchParams;
  const session = await getSession();
  if (!session) redirect(`/${locale}/login`);

  const t = await getTranslations({ locale, namespace: "supplier" });
  const suppliers = await getSuppliers();

  return (
    <div className="space-y-4 w-full">
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        icon={<Truck className="w-7 h-7 text-[#182235]" />}
      />
      <SupplierManager suppliers={suppliers} isAdmin={session.role === "admin"} searchQuery={q} typeFilter={type} />
    </div>
  );
}
