import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import PengaturanWebsiteClient from "./PengaturanWebsiteClient";

export default async function PengaturanWebsitePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { locale } = await params;
  const { tab = "identitas" } = await searchParams;
  const session = await getSession();

  if (!session) {
    redirect(`/${locale}/login`);
  }

  if (session.role !== "admin") {
    redirect(`/${locale}/dashboard`);
  }

  return (
    <div className="p-4 md:p-6 min-w-0">
      <div className="max-w-6xl mx-auto flex flex-col gap-6 min-w-0">
        <PengaturanWebsiteClient locale={locale} initialTab={tab} />
      </div>
    </div>
  );
}
