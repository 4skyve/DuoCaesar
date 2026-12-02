import { getTranslations } from "next-intl/server";
import { getUsers } from "@/actions/user";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import UserManager from "./UserManager";
import PageHeader from "@/components/pos/PageHeader";
import { Users } from "lucide-react";

export default async function PenggunaPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; role?: string }>;
}) {
  const { locale } = await params;
  const { q, role } = await searchParams;

  const session = await getSession();

  if (!session || session.role !== "admin") {
    redirect(`/${locale}/dashboard`);
  }

  const t = await getTranslations({
    locale,
    namespace: "pengguna",
  });

  const users = await getUsers();

  return (
    <div className="space-y-4 w-full">
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        icon={<Users className="w-7 h-7 text-[#182235]" />}
      />

      <UserManager
        locale={locale}
        users={users}
        currentUserId={session.userId}
        searchQuery={q}
        roleFilter={role}
      />
    </div>
  );
}