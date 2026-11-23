import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import PageHeader from "@/components/pos/PageHeader";
import {
  Globe,
  Image as ImageIcon,
  MapPin,
  MessageCircle,
  Save,
  Trash2,
  Upload,
  Camera,
  Eye,
  Clock,
  Store,
  Info,
  GripVertical,
  ChevronUp,
  ChevronDown,
  Edit2,
  PlusCircle,
} from "lucide-react";

export default async function EditorTentangKamiPage({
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

  return (
    <div className="p-4 md:p-6 min-w-0">
      <div className="max-w-6xl mx-auto flex flex-col gap-6 min-w-0">

        <PageHeader
          title="Editor Tentang Kami"
          subtitle="Kelola informasi profil, galeri fasilitas, misi, nilai inti, dan CTA halaman Tentang Kami"
          icon={
            <Info className="w-5 h-5" />
          }
          action={
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1e293b] hover:bg-slate-800 text-white text-sm font-medium shadow transition-all">
              <Save className="w-4 h-4" />
              <span>Simpan Pengaturan</span>
            </button>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* LEFT COLUMN: Hero + Profil + Galeri */}
          <div className="lg:col-span-7 flex flex-col gap-6">

            {/* Card 1: Hero Banner */}
            <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
              <div className="flex items-start gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-neutral-900 text-base">Hero Banner Tentang Kami</h3>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Judul utama, deskripsi pengenalan perusahaan, dan gambar latar belakang.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-neutral-700 mb-1 block">Judul Utama (Hero Title)</label>
                  <input
                    type="text"
                    defaultValue="Tentang Duo Caesar"
                    className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 font-medium focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-neutral-700 mb-1 block">Deskripsi Pendukung (Hero Subtitle)</label>
                  <textarea
                    rows={3}
                    defaultValue="Mitra terpercaya Anda untuk kebutuhan grosir makanan ringan premium dan kebutuhan bisnis."
                    className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 leading-relaxed focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Image upload */}
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-neutral-700">Gambar Latar Belakang Hero</label>
                  <span className="text-[11px] text-neutral-400">1920x1080px (16:9)</span>
                </div>

                <div className="relative rounded-xl overflow-hidden border border-neutral-200 bg-neutral-900 h-52 group">
                  <img
                    src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1800&q=85"
                    alt="Hero Tentang Kami"
                    className="w-full h-full object-cover opacity-80"
                  />
                  <div className="absolute top-3 left-3 bg-neutral-900/70 backdrop-blur-md text-white text-[11px] px-2 py-0.5 rounded font-medium">
                    Live Background
                  </div>
                  <div className="absolute top-3 right-3 bg-neutral-900/70 backdrop-blur-md text-white text-[11px] px-2 py-0.5 rounded font-mono truncate max-w-[140px]">
                    hero-about-caesars.webp
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                    <button className="flex-1 bg-white/90 hover:bg-white text-neutral-900 text-xs font-semibold py-2 px-3 rounded-lg shadow backdrop-blur-sm flex items-center justify-center gap-1.5 transition">
                      <ImageIcon className="w-4 h-4" />
                      Ganti Gambar
                    </button>
                    <button className="bg-red-500/90 hover:bg-red-600 text-white p-2 rounded-lg shadow backdrop-blur-sm transition">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: Profil Perusahaan */}
            <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
              <div className="flex items-start gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-neutral-900 text-base">Profil Perusahaan</h3>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Cerita & latar belakang perusahaan yang ditampilkan di halaman Tentang Kami.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-semibold text-neutral-700">Judul Profil</label>
                  </div>
                  <input
                    type="text"
                    defaultValue="Distributor Snack Terpercaya untuk Bisnis Anda"
                    className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 font-medium focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-semibold text-neutral-700">Deskripsi Perusahaan (Paragraf 1)</label>
                  </div>
                  <textarea
                    rows={3}
                    defaultValue="Duo Caesar bukan sekadar pemasok, kami adalah mitra pertumbuhan Anda. Kami hadir sebagai toko snack grosir yang menyediakan beragam produk makanan ringan untuk memenuhi kebutuhan usaha dengan mudah dan efisien."
                    className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-700 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-semibold text-neutral-700">Deskripsi Perusahaan (Paragraf 2)</label>
                  </div>
                  <textarea
                    rows={3}
                    defaultValue="Kami berkomitmen memberikan proses pemesanan dan distribusi yang praktis, transparan, serta dapat diandalkan untuk mendukung perkembangan bisnis pelanggan."
                    className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-700 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Galeri + Misi + Nilai + CTA */}
          <div className="lg:col-span-5 flex flex-col gap-6">

            {/* Card 3: Galeri Fasilitas */}
            <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
              <div className="flex items-start gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-neutral-900 text-base">Galeri Fasilitas</h3>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Unggah & kelola foto-foto gudang, area distribusi, dan rak display produk.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {/* Gallery grid */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    "https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=400&q=85",
                    "https://plus.unsplash.com/premium_photo-1681426730828-bfee2d13861d?w=400&auto=format&fit=crop&q=60",
                    "https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=400&q=85",
                  ].map((src, idx) => (
                    <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-neutral-200 bg-neutral-100 group">
                      <img src={src} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                      <div className="absolute bottom-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-1.5 bg-white/90 hover:bg-white rounded-md text-xs text-neutral-700 shadow-sm backdrop-blur-sm">
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button className="p-1.5 bg-white/90 hover:bg-white rounded-md text-xs text-red-500 shadow-sm backdrop-blur-sm">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <button className="w-full border border-dashed border-neutral-300 hover:border-neutral-400 text-neutral-600 text-xs font-semibold py-2.5 rounded-lg flex items-center justify-center gap-1.5 bg-white transition">
                  <Upload className="w-4 h-4" />
                  Upload Gambar Baru
                </button>
              </div>
            </div>

            {/* Card 4: Misi Kami */}
            <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
              <div className="flex items-start gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-neutral-900 text-base">Misi Kami</h3>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Pesan utama perusahaan yang menjadi fokus operasional Duo Caesar.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-neutral-700 mb-1 block">Judul Misi</label>
                  <input
                    type="text"
                    defaultValue="Misi Kami"
                    className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-neutral-700 mb-1 block">Deskripsi Misi</label>
                  <textarea
                    rows={4}
                    defaultValue="Misi kami adalah mendukung pertumbuhan usaha toko ritel, reseller, dan berbagai kebutuhan bisnis lainnya dengan menyediakan pasokan merek-merek terpercaya secara konsisten. Kami berupaya menjembatani produsen berkualitas dengan pasar yang membutuhkan melalui sistem distribusi yang efisien."
                    className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-700 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Card 5: Nilai Inti */}
            <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
              <div className="flex items-start gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-neutral-900 text-base">Nilai Inti</h3>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Tiga nilai utama yang ditampilkan di website.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {/* Nilai 1 */}
                <div className="p-3 rounded-lg bg-neutral-50/50 border border-neutral-200/60">
                  <label className="text-xs font-semibold text-neutral-700 mb-1 block">Nilai 1 - Keandalan</label>
                  <input
                    type="text"
                    defaultValue="Keandalan"
                    className="w-full px-3 py-1.5 text-sm bg-white border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Nilai 2 */}
                <div className="p-3 rounded-lg bg-neutral-50/50 border border-neutral-200/60">
                  <label className="text-xs font-semibold text-neutral-700 mb-1 block">Nilai 2 - Kualitas Terpercaya</label>
                  <input
                    type="text"
                    defaultValue="Kualitas Terpercaya"
                    className="w-full px-3 py-1.5 text-sm bg-white border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Nilai 3 */}
                <div className="p-3 rounded-lg bg-neutral-50/50 border border-neutral-200/60">
                  <label className="text-xs font-semibold text-neutral-700 mb-1 block">Nilai 3 - Transparansi</label>
                  <input
                    type="text"
                    defaultValue="Transparansi"
                    className="w-full px-3 py-1.5 text-sm bg-white border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Card 6: CTA Produk */}
            <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
              <div className="flex items-start gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-neutral-900 text-base">CTA Produk</h3>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Ajakan untuk melihat katalog produk Duo Caesar.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-neutral-700 mb-1 block">Judul CTA</label>
                  <input
                    type="text"
                    defaultValue="Temukan Produk Favorit Anda"
                    className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-neutral-700 mb-1 block">Deskripsi CTA</label>
                  <textarea
                    rows={2}
                    defaultValue="Jelajahi katalog lengkap kami dan temukan berbagai penawaran menarik untuk mengembangkan bisnis Anda hari ini."
                    className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-700 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-neutral-700 mb-1 block">Teks Tombol</label>
                  <input
                    type="text"
                    defaultValue="Lihat Produk"
                    className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-neutral-700 mb-1 block">Tautan Tujuan URL</label>
                  <input
                    type="text"
                    defaultValue="/katalog"
                    className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-600 font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}