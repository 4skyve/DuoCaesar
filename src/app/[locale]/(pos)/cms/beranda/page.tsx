import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  ChevronRight,
  ExternalLink,
  Save,
  Rocket,
  RefreshCw,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronUp,
  ChevronDown,
  Image as ImageIcon,
  Trash2,
  CheckCircle,
  Edit2,
  Package,
  Tag,
  ShieldCheck,
  MessageCircle,
  PlusCircle,
  GripVertical,
  Sliders,
} from "lucide-react";

export default async function EditorBerandaPage({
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

  const settings = await prisma.storeSetting.findFirst();

  return (
    <div className="bg-[#f8fafc] min-h-screen text-[#1e293b] p-4 md:p-8 font-sans">
      <div className="max-w-[1280px] mx-auto flex flex-col gap-6">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#64748b] tracking-wider uppercase">
              <span>KELOLA WEBSITE (CMS)</span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#2563eb]">Editor Beranda</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-[#0f172a] tracking-tight">
              Editor Beranda (Homepage Editor)
            </h1>
            <p className="text-sm text-[#64748b]">
              Sesuaikan urutan, visibilitas, dan konten visual seksi halaman utama website publik dalam satu tempat.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-sm font-medium shadow-sm transition-all">
              <ExternalLink className="w-4 h-4" />
              <span>Pratinjau Website</span>
            </button>

            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-sm font-medium shadow-sm transition-all relative">
              <Save className="w-4 h-4" />
              <span>Simpan Draf</span>
              <span className="absolute -top-2 -right-1 bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow">
                2 Draf Siap Rilis
              </span>
            </button>

            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1e293b] hover:bg-slate-800 text-white text-sm font-medium shadow transition-all">
              <Rocket className="w-4 h-4" />
              <span>Publikasikan Perubahan</span>
            </button>
          </div>
        </div>

        {/* Info Banner / Realtime sync */}
        <div className="bg-[#f0f7ff] border border-[#bfdbfe] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start md:items-center gap-3">
            <div className="p-2 rounded-lg bg-[#dbeafe] text-[#1d4ed8]">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#1e40af]">Sinkronisasi Otomatis Kasir & POS</h4>
              <p className="text-xs text-[#3b82f6] mt-0.5">
                Seksi <span className="font-semibold">"Produk Terlaris"</span> dan <span className="font-semibold">"Kategori Produk"</span> disinkronkan otomatis dari database transaksi POS kasir, sehingga selalu mutakhir tanpa konfigurasi manual di editor ini.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-white border border-[#bfdbfe] px-3 py-1.5 rounded-full shadow-sm text-xs text-[#1e40af] font-medium shrink-0 self-start md:self-auto">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Terhubung Real-Time
          </div>
        </div>

        {/* Section Structure Controls bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-200/60">
          <div className="flex items-center gap-2.5">
            <ArrowUpDown className="w-4 h-4 text-[#2563eb]" />
            <h2 className="text-base font-bold text-[#0f172a]">Struktur Seksi Beranda</h2>
            <span className="bg-slate-200 text-slate-700 text-xs font-semibold px-2 py-0.5 rounded-full">
              6 Komponen
            </span>
          </div>
          <p className="text-xs text-[#64748b]">
            Gunakan tombol panah untuk mengubah urutan tampilan
          </p>
        </div>

        {/* List of Sections */}
        <div className="space-y-4">

          {/* SECTION 01: Hero Section */}
          <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="p-4 bg-white border-b border-slate-100 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-lg bg-slate-900 text-white font-bold text-xs flex items-center justify-center">
                  01
                </span>
                <div className="flex items-center gap-1">
                  <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="font-bold text-slate-800 text-base">
                  Hero Section (Banner Utama)
                </h3>
                <span className="bg-blue-50 text-blue-600 border border-blue-100 text-[11px] font-medium px-2 py-0.5 rounded">
                  Bagian Teratas
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-medium">Ditampilkan</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked className="sr-only peer" />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-900"></div>
                  </label>
                </div>
                <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                  <ChevronUp className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content Form */}
            <div className="p-6 bg-[#f8fafc]/50">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left Form Inputs */}
                <div className="lg:col-span-7 flex flex-col gap-4">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs font-semibold text-slate-700">Judul Utama (Headline)</label>
                      <span className="text-[11px] text-slate-400">52 / 80 Karakter</span>
                    </div>
                    <input
                      type="text"
                      defaultValue={settings?.heroTitle ?? "Temukan Beragam Snack Favorit dengan Harga Grosir"}
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs font-semibold text-slate-700">Subjudul / Deskripsi Pendukung</label>
                      <span className="text-[11px] text-slate-400">132 / 180 Karakter</span>
                    </div>
                    <textarea
                      rows={3}
                      defaultValue={settings?.heroSubtitle ?? "Pusat grosir snack berkualitas untuk kebutuhan toko, warung, dan reseller Anda. Belanja jumlah besar dengan harga kompetitif dan stok selalu siap."}
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700"
                    />
                  </div>

                  {/* Buttons Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs font-medium text-slate-500 mb-1 block">Teks Tombol Utama</label>
                        <input
                          type="text"
                          defaultValue="Jelajahi Produk"
                          className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 font-medium"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-slate-500 mb-1 block">Tautan Tujuan URL</label>
                        <input
                          type="text"
                          defaultValue="/katalog"
                          className="w-full px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-600 font-mono text-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="text-xs font-medium text-slate-500 mb-1 block">Teks Tombol WhatsApp</label>
                        <input
                          type="text"
                          defaultValue="Hubungi Kami (WhatsApp)"
                          className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 font-medium"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-slate-500 mb-1 block">Nomor WhatsApp Tujuan</label>
                        <input
                          type="text"
                          defaultValue="0812-3456-7890"
                          className="w-full px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-600 font-mono text-xs"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Image Upload */}
                <div className="lg:col-span-5 flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-semibold text-slate-700">Gambar Latar Belakang Hero</label>
                    <span className="text-[11px] text-slate-400">1920x1080px (16:9)</span>
                  </div>
                  
                  <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900 h-52 group">
                    <img
                      src="https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=800&q=80"
                      alt="Hero Background"
                      className="w-full h-full object-cover opacity-80"
                    />
                    <div className="absolute top-3 left-3 bg-slate-900/70 backdrop-blur-md text-white text-[11px] px-2 py-0.5 rounded font-medium">
                      Live Background
                    </div>
                    <div className="absolute top-3 right-3 bg-slate-900/70 backdrop-blur-md text-white text-[11px] px-2 py-0.5 rounded font-mono truncate max-w-[140px]">
                      hero-warehouse-caesars.webp
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                      <button className="flex-1 bg-white/90 hover:bg-white text-slate-900 text-xs font-semibold py-2 px-3 rounded-lg shadow backdrop-blur-sm flex items-center justify-center gap-1.5 transition">
                        <ImageIcon className="w-4 h-4" />
                        Ganti Gambar
                      </button>
                      <button className="bg-red-500/90 hover:bg-red-600 text-white p-2 rounded-lg shadow backdrop-blur-sm transition">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-tight mt-1">
                    Memastikan teks headline tetap kontras dan mudah terbaca di atas latar foto.
                  </p>
                </div>

              </div>

              {/* Unsaved draft action bar */}
              <div className="mt-6 pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-emerald-600 text-xs font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  Perubahan draf disimpan otomatis pada 14:48 WIB
                </div>
                <div className="flex items-center gap-3">
                  <button className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition">
                    Batal
                  </button>
                  <button className="px-5 py-2 text-xs font-semibold text-white bg-[#1e293b] hover:bg-slate-800 rounded-lg shadow transition flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4" />
                    Simpan & Terapkan Perubahan
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 02: Promotional Banner */}
          <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center">
                02
              </span>
              <div className="flex items-center gap-1">
                <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>
              <h3 className="font-bold text-slate-800 text-sm md:text-base">
                Promotional Banner (Promo Grosir)
              </h3>
              <span className="bg-amber-50 text-amber-600 border border-amber-100 text-[11px] font-medium px-2 py-0.5 rounded">
                Promo Aktif
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-2 text-xs text-slate-500">
                <span className="font-medium text-slate-700">Diskon Khusus Kartonan Akhir Bulan</span>
                <span>• CTA: "Klaim Promo WhatsApp" (/promo-grosir)</span>
                <span className="text-slate-400 ml-2">Berakhir 30 Apr 2026</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-medium hidden sm:inline">Ditampilkan</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked className="sr-only peer" />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-900"></div>
                  </label>
                </div>
                <button className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1 transition">
                  <Edit2 className="w-3.5 h-3.5" />
                  Edit Konten
                </button>
              </div>
            </div>
          </section>

          {/* SECTION 03: Store Introduction */}
          <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center">
                03
              </span>
              <div className="flex items-center gap-1">
                <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>
              <h3 className="font-bold text-slate-800 text-sm md:text-base">
                Cerita & Tentang Toko (Store Introduction)
              </h3>
              <span className="bg-slate-100 text-slate-600 border border-slate-200 text-[11px] font-medium px-2 py-0.5 rounded">
                Profil Toko
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-2 text-xs text-slate-500">
                <span className="font-medium text-slate-700">Mitra Terpercaya Pasokan Camilan Nusantara</span>
                <span>• Dedikasi melayani ratusan warung dan UMKM sejak 2018...</span>
                <span className="text-slate-400 ml-2">2 Foto Terlampir</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-medium hidden sm:inline">Ditampilkan</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked className="sr-only peer" />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-900"></div>
                  </label>
                </div>
                <button className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1 transition">
                  <Edit2 className="w-3.5 h-3.5" />
                  Edit Konten
                </button>
              </div>
            </div>
          </section>

          {/* SECTION 04: Store Advantages (Expanded) */}
          <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="p-4 bg-white border-b border-slate-100 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-lg bg-slate-900 text-white font-bold text-xs flex items-center justify-center">
                  04
                </span>
                <div className="flex items-center gap-1">
                  <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="font-bold text-slate-800 text-base">
                  Kenapa Memilih Kami? (Store Advantages)
                </h3>
                <span className="bg-blue-50 text-blue-600 border border-blue-100 text-[11px] font-medium px-2 py-0.5 rounded">
                  4 Nilai Keunggulan
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-medium">Ditampilkan</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked className="sr-only peer" />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-900"></div>
                  </label>
                </div>
                <button className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1 transition">
                  <ChevronUp className="w-4 h-4" />
                  Tutup
                </button>
              </div>
            </div>

            {/* Advantages Cards Grid */}
            <div className="p-6 bg-[#f8fafc]/50">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Card 1 */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col justify-between shadow-sm relative group">
                  <div className="absolute top-3 right-3 text-[10px] text-slate-400 font-medium">Kartu #1</div>
                  <div>
                    <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                      <Package className="w-5 h-5" />
                    </div>
                    <h4 className="font-bold text-slate-800 text-sm mb-1.5">Pilihan Produk Beragam</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Ratusan varian biskuit, keripik, wafer & permen terlaris langsung dari produsen ternama.
                    </p>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-4 mt-2 border-t border-slate-100">
                    <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button className="p-1 text-slate-400 hover:text-red-500 rounded">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Card 2 */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col justify-between shadow-sm relative group">
                  <div className="absolute top-3 right-3 text-[10px] text-slate-400 font-medium">Kartu #2</div>
                  <div>
                    <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
                      <Tag className="w-5 h-5" />
                    </div>
                    <h4 className="font-bold text-slate-800 text-sm mb-1.5">Harga Grosir Tangan Pertama</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Skema harga kartonan bertingkat langsung dari distributor tanpa perantara tambahan.
                    </p>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-4 mt-2 border-t border-slate-100">
                    <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button className="p-1 text-slate-400 hover:text-red-500 rounded">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Card 3 */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col justify-between shadow-sm relative group">
                  <div className="absolute top-3 right-3 text-[10px] text-slate-400 font-medium">Kartu #3</div>
                  <div>
                    <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <h4 className="font-bold text-slate-800 text-sm mb-1.5">Kualitas & Tanggal Terjamin</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Kontrol expired date ketat dengan perputaran stok cepat untuk kesegaran maksimal.
                    </p>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-4 mt-2 border-t border-slate-100">
                    <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button className="p-1 text-slate-400 hover:text-red-500 rounded">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Card 4 */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col justify-between shadow-sm relative group">
                  <div className="absolute top-3 right-3 text-[10px] text-slate-400 font-medium">Kartu #4</div>
                  <div>
                    <div className="w-9 h-9 rounded-lg bg-[#25d366]/10 text-[#25d366] flex items-center justify-center mb-3">
                      <MessageCircle className="w-5 h-5" />
                    </div>
                    <h4 className="font-bold text-slate-800 text-sm mb-1.5">Pemesanan Cepat WhatsApp</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Admin responsif siap bantu kalkulasi ongkir kargo hemat untuk pengiriman skala besar.
                    </p>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-4 mt-2 border-t border-slate-100">
                    <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button className="p-1 text-slate-400 hover:text-red-500 rounded">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <button className="mt-4 border border-dashed border-slate-300 hover:border-slate-400 text-slate-600 text-xs font-semibold w-full py-2.5 rounded-xl flex items-center justify-center gap-1.5 bg-white transition">
                <PlusCircle className="w-4 h-4" />
                Tambah Poin Keunggulan Baru
              </button>
            </div>
          </section>

          {/* SECTION 05: FAQ (Expanded) */}
          <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="p-4 bg-white border-b border-slate-100 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-lg bg-slate-900 text-white font-bold text-xs flex items-center justify-center">
                  05
                </span>
                <div className="flex items-center gap-1">
                  <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="font-bold text-slate-800 text-base">
                  FAQ (Pertanyaan yang Sering Diajukan)
                </h3>
                <span className="bg-blue-50 text-blue-600 border border-blue-100 text-[11px] font-medium px-2 py-0.5 rounded">
                  4 Pertanyaan Aktif
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-medium">Ditampilkan</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked className="sr-only peer" />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-900"></div>
                  </label>
                </div>
                <button className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1 transition">
                  <ChevronUp className="w-4 h-4" />
                  Tutup
                </button>
              </div>
            </div>

            {/* FAQ Items */}
            <div className="p-6 bg-[#f8fafc]/50 flex flex-col gap-3">
              <p className="text-xs text-slate-500 mb-1">
                Kelola pertanyaan umum pelanggan seputar minimal order grosir, pengiriman, dan cara order via WhatsApp.
              </p>

              {/* FAQ Item 1 */}
              <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-start justify-between gap-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <GripVertical className="w-4 h-4 text-slate-300 mt-0.5 cursor-grab shrink-0" />
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">Apakah Caesar's Commerce melayani pembelian grosir dan kartonan?</h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Ya, kami spesialis melayani pembelian partai besar, kartonan, maupun bal-balan dengan harga bertingkat untuk kebutuhan warung, minimarket, serta reseller.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button className="p-1 text-slate-400 hover:text-red-500 rounded">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* FAQ Item 2 */}
              <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-start justify-between gap-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <GripVertical className="w-4 h-4 text-slate-300 mt-0.5 cursor-grab shrink-0" />
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">Bagaimana alur pemesanan melalui WhatsApp?</h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Pilih produk di katalog website, klik tombol 'Pesan via WhatsApp', dan admin kami akan mengonfirmasi ketersediaan stok, total biaya, dan estimasi waktu ekspedisi kargo.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button className="p-1 text-slate-400 hover:text-red-500 rounded">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* FAQ Item 3 */}
              <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-start justify-between gap-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <GripVertical className="w-4 h-4 text-slate-300 mt-0.5 cursor-grab shrink-0" />
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">Apakah harga di website sudah termasuk PPN?</h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Seluruh harga yang tertera adalah harga netto transparan sesuai ketentuan grosir resmi tanpa biaya tersembunyi.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button className="p-1 text-slate-400 hover:text-red-500 rounded">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* FAQ Item 4 */}
              <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-start justify-between gap-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <GripVertical className="w-4 h-4 text-slate-300 mt-0.5 cursor-grab shrink-0" />
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">Layanan ekspedisi atau kargo apa yang digunakan?</h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Kami bekerja sama dengan kargo rekanan terpercaya untuk pengiriman ke seluruh Jawa Timur dan pulau Jawa serta ekspedisi laut untuk luar pulau.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button className="p-1 text-slate-400 hover:text-red-500 rounded">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <button className="mt-2 border border-dashed border-slate-300 hover:border-slate-400 text-slate-600 text-xs font-semibold w-full py-2.5 rounded-xl flex items-center justify-center gap-1.5 bg-white transition">
                <PlusCircle className="w-4 h-4" />
                Tambah Pertanyaan Baru
              </button>
            </div>
          </section>

          {/* SECTION 06: Footer Website */}
          <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center">
                06
              </span>
              <div className="flex items-center gap-1">
                <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>
              <h3 className="font-bold text-slate-800 text-sm md:text-base">
                Footer Website (Informasi & Tautan)
              </h3>
              <span className="bg-slate-100 text-slate-600 border border-slate-200 text-[11px] font-medium px-2 py-0.5 rounded">
                Wajib Tampil
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-2 text-xs text-slate-500">
                <Sliders className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Deskripsi singkat toko, link navigasi cepat, nomor CS WhatsApp, jam kerja operasional, dan copyright 2026.</span>
                <span className="text-slate-400 ml-2 shrink-0">Terakhir diubah 12 Apr 2026</span>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2.5 py-1 rounded">
                  Selalu Aktif
                </span>
                <button className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1 transition">
                  <Edit2 className="w-3.5 h-3.5" />
                  Edit Konten
                </button>
              </div>
            </div>
          </section>

        </div>

      </div>
    </div>
  );
}
