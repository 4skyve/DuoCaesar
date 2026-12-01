import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import PageHeader from "@/components/pos/PageHeader";
import { prisma } from "@/lib/prisma";
import {
  Images,
  Upload,
  Search,
  Trash2,
  Download,
  Eye,
  PlusCircle,
  X,
  CheckCircle2,
} from "lucide-react";

export default async function MediaLibraryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "cms.media" });
  const session = await getSession();

  if (!session) {
    redirect(`/${locale}/login`);
  }

  // Admin only for CMS
  if (session.role !== "admin") {
    redirect(`/${locale}/dashboard`);
  }

  const categories = [
    "Semua Media",
    "Hero Beranda",
    "Section Beranda",
    "Hero Tentang Kami",
    "Galeri Fasilitas",
    "Section Tentang Kami",
    "Logo",
    "Footer",
  ];

  // Real data from DB
  const mediaItems = await prisma.media.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="p-4 md:p-6 min-w-0">
      <div className="max-w-6xl mx-auto flex flex-col gap-6 min-w-0">

        <PageHeader
          title={t("title")}
          subtitle={t("subtitle")}
          icon={
            <Images className="w-5 h-5" />
          }
          action={
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1e293b] hover:bg-slate-800 text-white text-sm font-medium shadow transition-all">
              <Upload className="w-4 h-4" />
              <span>{t("upload")}</span>
            </button>
          }
        />

        {/* Search & filter */}
        <div className="flex items-center gap-3 p-3 bg-white border border-neutral-200 rounded-lg shadow-sm">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder={t("search")}
              className="w-full pl-9 pr-3 py-2 text-sm bg-neutral-50/50 border border-neutral-200 rounded-md focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <select className="px-3 py-2 text-sm bg-white border border-neutral-200 rounded-md focus:outline-none focus:border-blue-500">
              <option value="">{t("allCategories")}</option>
              {categories.slice(1).map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Media grid */}
        <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
          {mediaItems.length === 0 ? (
            <div className="text-center py-12 text-neutral-500">{t("empty")}</div>
          ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-5">

            {mediaItems.map((item: any) => (
              <div key={item.id} className="group relative rounded-lg overflow-hidden border border-neutral-200 bg-neutral-50 aspect-[4/3] cursor-pointer hover:border-blue-300 hover:shadow-md transition-all">
                <img
                  src={item.url}
                  alt={item.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />

                {/* Overlay */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button className="p-2 bg-white/90 hover:bg-white text-neutral-900 rounded-lg shadow-sm backdrop-blur-sm transition">
                    <Eye className="w-4 h-4" />
                  </button>
                  <button className="p-2 bg-white/90 hover:bg-white text-neutral-900 rounded-lg shadow-sm backdrop-blur-sm transition">
                    <Download className="w-4 h-4" />
                  </button>
                  <button className="p-2 bg-white/90 hover:bg-white text-red-500 rounded-lg shadow-sm backdrop-blur-sm transition">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Info overlay */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2 pt-6">
                  <div className="text-[11px] font-semibold text-white truncate">{item.name}</div>
                  <div className="flex items-center gap-2 mt-0.5 text-[10px] text-neutral-300">
                    {item.category && <span>{item.category}</span>}
                    {item.category && item.format && <span>•</span>}
                    {item.format && <span>{item.format}</span>}
                    {item.size && item.format && <span>•</span>}
                    {item.size != null && <span>{Math.round(item.size / 1024)} KB</span>}
                  </div>
                </div>
              </div>
            ))}

          </div>
          )}
        </div>

        {/* Upload dropzone */}
        <div className="bg-white border-2 border-dashed border-neutral-300 rounded-xl p-8 text-center hover:border-neutral-400 transition-colors cursor-pointer">
          <div className="w-12 h-12 rounded-lg bg-neutral-100 text-neutral-600 flex items-center justify-center mx-auto mb-3">
            <Upload className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-semibold text-neutral-900">{t("uploadZone")}</h3>
          <p className="text-xs text-neutral-500 mt-1">
            {t("uploadHint")}
          </p>
        </div>

      </div>
    </div>
  );
}
