import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import PageHeader from "@/components/pos/PageHeader";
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
  const session = await getSession();

  if (!session) {
    redirect(`/${locale}/login`);
  }

  // Admin only for CMS
  if (session.role !== "admin") {
    redirect(`/${locale}/dashboard`);
  }

  const managedPages = [
    {
      key: "beranda",
      title: "Beranda",
      status: "Published" as const,
      lastUpdated: "2 jam lalu",
    },
    {
      key: "tentang-kami",
      title: "Tentang Kami",
      status: "Published" as const,
      lastUpdated: "1 hari lalu",
    },
    {
      key: "faq",
      title: "FAQ",
      status: "Draft" as const,
      lastUpdated: "3 hari lalu",
    },
    {
      key: "kontak",
      title: "Kontak",
      status: "Perlu diperbarui" as const,
      lastUpdated: "2 minggu lalu",
    },
  ];

  const recentActivity = [
    {
      key: 1,
      action: "Perbarui headline hero",
      target: "Beranda",
      user: "admin",
      time: "14:32 WIB",
      icon: Save,
      color: "text-blue-600",
    },
    {
      key: 2,
      action: "Publish konten FAQ",
      target: "FAQ",
      user: "admin",
      time: "13:10 WIB",
      icon: Rocket,
      color: "text-emerald-600",
    },
    {
      key: 3,
      action: "Perbarui jam operasional toko",
      target: "Kontak",
      user: "admin",
      time: "Senin, 21 Nov",
      icon: Clock,
      color: "text-amber-600",
    },
  ];

  const needsUpdate = [
    { key: 1, page: "Kontak", field: "Jam operasional", suggestion: "Perbarui dengan jadwal terbaru" },
    { key: 2, page: "FAQ", field: "Jawaban kategori produk & layanan", suggestion: "Lengkapi jawaban sesuai kebijakan baru" },
  ];

  const quickActions = [
    { key: 1, title: "Buka Editor Beranda", description: "Ubah konten & layout halaman utama", icon: FileText, href: `/${locale}/cms/halaman-website?tab=beranda` },
    { key: 2, title: "Klik untuk Kelola Halaman Website", description: "Kelola semua halaman konten", icon: LayoutDashboard, href: `/${locale}/cms/halaman-website` },
    { key: 3, title: "Upload Media", description: "Tambahkan gambar baru ke library", icon: Images, href: `/${locale}/cms/media-library` },
    { key: 4, title: "Simpan Draft", description: "Catat perubahan sebelum publish", icon: Save, href: `/${locale}/cms/dashboard` },
  ];

  return (
    <div className="p-4 md:p-6 min-w-0">
      <div className="max-w-6xl mx-auto flex flex-col gap-6 min-w-0">
        <PageHeader
          title="Dashboard CMS"
          subtitle="Pantau status konten, aktivitas, dan akses cepat untuk kelola website katalog Duo Caesar"
          icon={
            <LayoutDashboard className="w-5 h-5" />
          }
          action={
            <button className="px-4 py-2 rounded-lg bg-[#1F416B] hover:bg-[#183456] text-white text-sm font-medium transition-colors">
              <span className="flex items-center gap-2">
                <Rocket className="w-4 h-4" />
                Publikasikan Semua Perubahan
              </span>
            </button>
          }
        />

        {/* Summary stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 min-w-0">
          <StatCard
            title="Halaman Web"
            value={managedPages.length}
            subtitle="Total halaman yang dikelola"
            icon={<FileText className="w-5 h-5" />}
            badge="2 published"
            badgeType="success"
          />
          <StatCard
            title="FAQ Aktif"
            value={10}
            subtitle="Pertanyaan & jawaban"
            icon={<MessagesSquare className="w-5 h-5" />}
            badge="8 draft"
            badgeType="warning"
          />
          <StatCard
            title="Media"
            value={14}
            subtitle="Gambar tersimpan"
            icon={<Images className="w-5 h-5" />}
            badge="3 hero"
            badgeType="info"
          />
          <StatCard
            title="Status Publikasi"
            value="80%"
            subtitle="Konten published"
            icon={<CircleCheck className="w-5 h-5" />}
            badge="Perlu diperbarui"
            badgeType="warning"
          />
        </div>

        {/* Pages management list */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-w-0">
          <ContentCard
            title="Daftar Halaman Dikelola"
            subtitle="Semua halaman konten website katalog Duo Caesar"
            className="lg:col-span-2 min-w-0"
            action={
              <a
                href={`/${locale}/cms/halaman-website`}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
              >
                Lihat editor <ArrowUpRight className="w-4 h-4" />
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
                        Terakhir diubah: {page.lastUpdated}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={page.status} />
                    <a
                      href={`/${locale}/cms/halaman-website?tab=${page.key}`}
                      className="px-3 py-1.5 text-xs font-medium text-neutral-700 bg-white border border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50 rounded-md transition-colors"
                    >
                      Edit
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </ContentCard>

          <ContentCard
            title="Aktivitas Pengelolaan Terakhir"
            subtitle="Riwayat 5 perubahan konten terbaru"
            className="min-w-0"
          >
            <div className="space-y-3">
              {recentActivity.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.key} className="flex items-start gap-3 p-3 rounded-lg bg-neutral-50/50">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-white border border-neutral-200 ${item.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-neutral-800 line-clamp-1">{item.action}</div>
                      <div className="text-xs text-neutral-500 mt-0.5">
                        Halaman: <span className="font-medium text-neutral-700">{item.target}</span> · {item.user}
                      </div>
                      <div className="text-[11px] text-neutral-400 mt-0.5">{item.time}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </ContentCard>
        </div>

        {/* Needs update section */}
        <ContentCard
          title="Konten yang Perlu Diperbarui"
          subtitle="Item yang belum lengkap atau perlu review sebelum publish"
          className="min-w-0"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {needsUpdate.map((item) => (
              <div key={item.key} className="p-4 rounded-lg border border-amber-200/80 bg-amber-50/50 flex items-start gap-3">
                <CircleAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-neutral-900">
                    {item.page} - {item.field}
                  </div>
                  <div className="text-xs text-neutral-500 mt-1">{item.suggestion}</div>
                </div>
                <a
                  href={`/${locale}/cms/halaman-website`}
                  className="ml-auto shrink-0 text-xs text-amber-800 font-semibold hover:text-amber-900"
                >
                  Edit →
                </a>
              </div>
            ))}
          </div>
        </ContentCard>

        {/* Quick actions */}
        <ContentCard
          title="Quick Actions"
          subtitle="Jalan pintas menuju editor halaman & kelola media"
          className="min-w-0"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <a
                  key={action.key}
                  href={action.href}
                  className="group p-4 rounded-lg border border-neutral-200 bg-white hover:border-blue-300 hover:shadow-md transition-all min-w-0"
                >
                  <div className="w-10 h-10 rounded-lg bg-neutral-50 border border-neutral-200 flex items-center justify-center text-[#263f60] mb-3">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="text-sm font-semibold text-neutral-800 group-hover:text-blue-700 transition-colors">
                    {action.title}
                  </div>
                  <div className="text-xs text-neutral-400 mt-1 line-clamp-1">{action.description}</div>
                </a>
              );
            })}
          </div>
        </ContentCard>

      </div>
    </div>
  );
}
