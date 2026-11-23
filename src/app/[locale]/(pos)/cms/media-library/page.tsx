import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import PageHeader from "@/components/pos/PageHeader";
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

  const mediaItems = [
    {
      id: 1,
      name: "hero-warehouse-caesars.webp",
      src: "https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=800&q=80",
      category: "Hero Beranda",
      format: "WebP",
      size: "2.4 MB",
      dimensions: "1920 x 1080",
      uploadedAt: "14:48 WIB",
    },
    {
      id: 2,
      name: "about-caesars-profile.jpg",
      src: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1800&q=85",
      category: "Hero Tentang Kami",
      format: "JPEG",
      size: "3.1 MB",
      dimensions: "1920 x 1080",
      uploadedAt: "13:20 WIB",
    },
    {
      id: 3,
      name: "gallery-warehouse.jpg",
      src: "https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=700&q=85",
      category: "Galeri Fasilitas",
      format: "JPEG",
      size: "1.8 MB",
      dimensions: "1200 x 800",
      uploadedAt: "12:15 WIB",
    },
    {
      id: 4,
      name: "gallery-team.jpg",
      src: "https://plus.unsplash.com/premium_photo-1681426730828-bfee2d13861d?w=600&auto=format&fit=crop&q=60",
      category: "Galeri Fasilitas",
      format: "WebP",
      size: "2.1 MB",
      dimensions: "1200 x 800",
      uploadedAt: "10:30 WIB",
    },
    {
      id: 5,
      name: "gallery-packing.jpg",
      src: "https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=700&q=85",
      category: "Galeri Fasilitas",
      format: "JPEG",
      size: "1.9 MB",
      dimensions: "1200 x 800",
      uploadedAt: "09:45 WIB",
    },
    {
      id: 6,
      name: "logo-caesars-main.png",
      src: "https://images.unsplash.com/photo-1620766958102-af71b50639cf?q=80&w=1170&auto=format&fit=crop",
      category: "Logo",
      format: "PNG",
      size: "540 KB",
      dimensions: "512 x 512",
      uploadedAt: "Senin, 21 Nov",
    },
    {
      id: 7,
      name: "footer-section.jpg",
      src: "https://images.unsplash.com/photo-1597757288540-e00dda4014db?q=80&w=1979&auto=format&fit=crop",
      category: "Footer",
      format: "JPEG",
      size: "1.2 MB",
      dimensions: "1920 x 600",
      uploadedAt: "Senin, 21 Nov",
    },
    {
      id: 8,
      name: "section-promo.jpg",
      src: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=500&q=80",
      category: "Section Beranda",
      format: "JPEG",
      size: "2.7 MB",
      dimensions: "1600 x 900",
      uploadedAt: "Senin, 21 Nov",
    },
  ];

  return (
    <div className="p-4 md:p-6 min-w-0">
      <div className="max-w-6xl mx-auto flex flex-col gap-6 min-w-0">

        <PageHeader
          title="Media Library"
          subtitle="Kelola seluruh gambar yang digunakan di website katalog Duo Caesar — upload, cari, dan kelola dengan mudah"
          icon={
            <Images className="w-5 h-5" />
          }
          action={
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1e293b] hover:bg-slate-800 text-white text-sm font-medium shadow transition-all">
              <Upload className="w-4 h-4" />
              <span>Upload Media Baru</span>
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
              placeholder="Cari nama file media..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-neutral-50/50 border border-neutral-200 rounded-md focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <select className="px-3 py-2 text-sm bg-white border border-neutral-200 rounded-md focus:outline-none focus:border-blue-500">
              <option value="">Semua Kategori</option>
              {categories.slice(1).map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Media grid */}
        <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-5">

            {mediaItems.map((item) => (
              <div key={item.id} className="group relative rounded-lg overflow-hidden border border-neutral-200 bg-neutral-50 aspect-[4/3] cursor-pointer hover:border-blue-300 hover:shadow-md transition-all">
                <img
                  src={item.src}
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
                    <span>{item.format}</span>
                    <span>•</span>
                    <span>{item.size}</span>
                    <span>•</span>
                    <span>{item.dimensions}</span>
                  </div>
                </div>
              </div>
            ))}

          </div>
        </div>

        {/* Upload dropzone */}
        <div className="bg-white border-2 border-dashed border-neutral-300 rounded-xl p-8 text-center hover:border-neutral-400 transition-colors cursor-pointer">
          <div className="w-12 h-12 rounded-lg bg-neutral-100 text-neutral-600 flex items-center justify-center mx-auto mb-3">
            <Upload className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-semibold text-neutral-900">Klik atau drop gambar di sini untuk upload</h3>
          <p className="text-xs text-neutral-500 mt-1">
            Format: JPG, PNG, WebP, GIF (maksimal 10MB)
          </p>
        </div>

      </div>
    </div>
  );
}