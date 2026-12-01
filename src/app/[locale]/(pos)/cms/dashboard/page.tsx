import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import PageHeader from "@/components/pos/PageHeader";
import { prisma } from "@/lib/prisma";
import {
  LayoutDashboard,
  FileText,
  MessagesSquare,
  Images,
  Save,
  Rocket,
  ArrowUpRight,
  ExternalLink,
  Clock,
  CircleCheck,
  CircleAlert,
  CircleX,
} from "lucide-react";
import { StatCard, ContentCard, StatusBadge } from "@/components/cms/CMSSharedComponents";

export default async function DashboardCMSPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "cms.dashboard" });
  const session = await getSession();

  if (!session) {
    redirect(`/${locale}/login`);
  }

  // Admin only for CMS
  if (session.role !== "admin") {
    redirect(`/${locale}/dashboard`);
  }

  // Real data from DB
  const [mediaCount, faqCount, faqActiveCount, categoryCount] = await Promise.all([
    prisma.media.count(),
    prisma.fAQ.count(),
    prisma.fAQ.count({ where: { isActive: true } }),
    prisma.fAQCategory.count(),
  ]);

  const managedPages = [
    { key: "beranda", title: "Beranda", status: "Published" as const, lastUpdated: "-" },
    { key: "tentang-kami", title: "Tentang Kami", status: "Published" as const, lastUpdated: "-" },
    { key: "faq", title: "FAQ", status: "Published" as const, lastUpdated: "-" },
    { key: "kontak", title: "Kontak", status: "Published" as const, lastUpdated: "-" },
  ];

  const quickActions = [
    { key: 1, title: t("qa1Title"), description: t("qa1Desc"), icon: FileText, href: `/${locale}/cms/halaman-website?tab=beranda` },
    { key: 2, title: t("qa2Title"), description: t("qa2Desc"), icon: LayoutDashboard, href: `/${locale}/cms/halaman-website` },
    { key: 3, title: t("qa3Title"), description: t("qa3Desc"), icon: Images, href: `/${locale}/cms/media-library` },
  ];

  return (
    <div className="p-4 md:p-6 min-w-0">
      <div className="max-w-6xl mx-auto flex flex-col gap-6 min-w-0">
        <PageHeader
          title={t("title")}
          subtitle={t("subtitle")}
          icon={<LayoutDashboard className="w-5 h-5" />}
        />

        {/* Summary stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 min-w-0">
          <StatCard
            title={t("pages")}
            value={managedPages.length}
            subtitle={t("pagesSubtitle")}
            icon={<FileText className="w-5 h-5" />}
            badge={t("pagesBadge")}
            badgeType="success"
          />
          <StatCard
            title={t("faqActive")}
            value={faqActiveCount}
            subtitle={t("faqSubtitle")}
            icon={<MessagesSquare className="w-5 h-5" />}
            badge={`${faqCount - faqActiveCount} ${t("draft")}`}
            badgeType="warning"
          />
          <StatCard
            title={t("media")}
            value={mediaCount}
            subtitle={t("mediaSubtitle")}
            icon={<Images className="w-5 h-5" />}
            badge={`${categoryCount} ${t("categories")}`}
            badgeType="info"
          />
          <StatCard
            title={t("publication")}
            value="100%"
            subtitle={t("publicationSubtitle")}
            icon={<CircleCheck className="w-5 h-5" />}
            badge={t("publicationBadge")}
            badgeType="success"
          />
        </div>

        {/* Pages management list */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-w-0">
          <ContentCard
            title={t("pagesList")}
            subtitle={t("pagesListSubtitle")}
            className="lg:col-span-2 min-w-0"
            action={
              <a
                href={`/${locale}/cms/halaman-website`}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
              >
                {t("viewEditor")} <ArrowUpRight className="w-4 h-4" />
              </a>
            }
          >
            <div className="space-y-3">
              {managedPages.map((page) => (
                <div key={page.key} className="flex items-center justify-between gap-3 p-3 rounded-lg bg-neutral-50/80 hover:bg-neutral-100 transition-colors min-w-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-white border border-neutral-200 flex items-center justify-center text-[#263f60] shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-neutral-800">{page.title}</div>
                      <div className="text-xs text-neutral-400">
                        {t("lastUpdated")}: {page.lastUpdated}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={page.status} />
                    <a
                      href={`/${locale}/cms/halaman-website?tab=${page.key}`}
                      className="px-3 py-1.5 text-xs font-medium text-neutral-700 bg-white border border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50 rounded-md transition-colors"
                    >
                      {t("edit")}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </ContentCard>

          <ContentCard
            title={t("quickActions")}
            subtitle={t("quickActionsSubtitle")}
            className="min-w-0"
          >
            <div className="space-y-3">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <a
                    key={action.key}
                    href={action.href}
                    className="group p-3 rounded-lg border border-neutral-200 bg-white hover:border-blue-300 hover:shadow-md transition-all min-w-0 flex items-center gap-3"
                  >
                    <div className="w-9 h-9 rounded-lg bg-neutral-50 border border-neutral-200 flex items-center justify-center text-[#263f60] shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-neutral-800 group-hover:text-blue-700 transition-colors">
                        {action.title}
                      </div>
                      <div className="text-xs text-neutral-400 line-clamp-1">{action.description}</div>
                    </div>
                  </a>
                );
              })}
            </div>
          </ContentCard>
        </div>
      </div>
    </div>
  );
}
