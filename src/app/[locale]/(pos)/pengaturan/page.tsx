import { getTranslations } from "next-intl/server";
import { getStoreSetting } from "@/actions/setting";
import SettingsForm from "./SettingsForm";
import PageHeader from "@/components/pos/PageHeader";
import { Settings } from "lucide-react";

export default async function PengaturanPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  const t = await getTranslations({
    locale,
    namespace: "settings",
  });

  const setting = await getStoreSetting();

  return (
    <div className="max-w-[1100px] space-y-1">
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        icon={<Settings className="w-7 h-7 text-[#182235]" />}
      />

      <SettingsForm
        locale={locale}
        setting={setting}
      />
    </div>
  );
}