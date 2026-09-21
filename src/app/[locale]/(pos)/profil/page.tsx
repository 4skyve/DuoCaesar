import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getOwnProfile } from "@/actions/profile";
import { getTranslations } from "next-intl/server";
import ProfileForm from "./ProfileForm";

export default async function ProfilPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const session = await getSession();
  if (!session) redirect(`/${locale}/login`);

  const user = await getOwnProfile();
  const t = await getTranslations({ locale, namespace: "profil" });

  return (
    <div className="max-w-md space-y-4">
      <div>
        <h1 className="text-xl font-bold text-primary-800">{t("title")}</h1>
        <p className="text-sm text-neutral-400">
          {session.role === "admin" ? t("descAdmin") : t("descKasir")}
        </p>
      </div>
      <ProfileForm locale={locale} session={session} user={user} />
    </div>
  );
}
