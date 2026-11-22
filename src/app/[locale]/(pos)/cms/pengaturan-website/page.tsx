import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import {
  ChevronRight,
  Globe,
  Image as ImageIcon,
  MapPin,
  MessageCircle,
  Share2,
  Save,
  Trash2,
  Upload,
  Phone,
  Mail,
  Camera,
  Eye,
  AlertCircle,
  Clock,
  Sliders,
  Store,
} from "lucide-react";

export default async function PengaturanWebsitePage({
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
    <div className="bg-[#f8fafc] min-h-screen text-[#1e293b] p-4 md:p-8 font-sans">
      <div className="max-w-[1280px] mx-auto flex flex-col gap-6">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#64748b] tracking-wider uppercase">
              <span>KELOLA WEBSITE (CMS)</span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#2563eb]">Pengaturan Website</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-[#0f172a] tracking-tight">
              Pengaturan Website & Identitas Toko
            </h1>
            <p className="text-sm text-[#64748b]">
              Kelola konfigurasi umum, identitas brand publik, kontak resmi, alamat gudang, dan tautan sosial media Caesar's Commerce.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button className="px-5 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-sm font-medium shadow-sm transition-all">
              Batal
            </button>
            <button className="flex items-center gap-2 px-5 py-2 rounded-lg bg-[#1e293b] hover:bg-slate-800 text-white text-sm font-medium shadow transition-all">
              <Save className="w-4 h-4" />
              <span>Simpan Pengaturan</span>
            </button>
          </div>
        </div>

        {/* 2 Column Layout: Left Column & Right Column */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* LEFT COLUMN: Identitas & Meta + Alamat & Jam Buka */}
          <div className="lg:col-span-7 flex flex-col gap-6">

            {/* CARD 1: Identitas & Meta Website */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-start gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Identitas & Meta Website</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Konfigurasi nama toko publik dan kata kunci SEO untuk optimasi pencarian pembeli grosir.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-semibold text-slate-700">Nama Toko Publik</label>
                    <span className="text-[11px] text-slate-400">Tampil di header & metadata</span>
                  </div>
                  <input
                    type="text"
                    defaultValue="Caesar's Commerce"
                    className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-slate-200 rounded-lg text-slate-800 font-medium focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">Tagline / Slogan Toko</label>
                  <input
                    type="text"
                    defaultValue="Pusat Grosir & Distribusi Snack Nusantara"
                    className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-slate-200 rounded-lg text-slate-800 font-medium focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-semibold text-slate-700">Judul Halaman (Browser Title)</label>
                    <span className="text-[11px] text-slate-400 font-medium">58/60 karakter</span>
                  </div>
                  <input
                    type="text"
                    defaultValue="Caesar's Commerce — Pusat Grosir Snack & Makanan Ringan"
                    className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-slate-200 rounded-lg text-slate-800 font-medium focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-semibold text-slate-700">Deskripsi Singkat Website (Meta SEO)</label>
                    <span className="text-[11px] text-slate-400 font-medium">132/160 karakter</span>
                  </div>
                  <textarea
                    rows={3}
                    defaultValue="Distributor dan pusat kulakan aneka snack, keripik, biskuit, dan wafer dengan harga grosir terbaik tangan pertama di Surabaya."
                    className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-slate-200 rounded-lg text-slate-800 leading-relaxed focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* CARD 2: Alamat Fisik Gudang & Jam Buka */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-start gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Alamat Fisik Gudang & Jam Buka</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Titik lokasi fisik untuk pengiriman logistik armada dan pick-up mandiri pembeli.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">Alamat Lengkap Kantor & Gudang Logistik</label>
                  <textarea
                    rows={2}
                    defaultValue="Jl. Industri Snack No. 42, Rungkut Industri, Surabaya 60293, Jawa Timur"
                    className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-2 block">Jadwal Jam Operasional Gudang</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    
                    {/* Senin - Jumat */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-600 uppercase">SENIN - JUMAT</span>
                        <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                      </div>
                      <input
                        type="text"
                        defaultValue="08.00 - 17.00 WIB"
                        className="w-full px-2.5 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg text-center"
                      />
                    </div>

                    {/* Sabtu */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-600 uppercase">SABTU</span>
                        <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                      </div>
                      <input
                        type="text"
                        defaultValue="08.00 - 15.00 WIB"
                        className="w-full px-2.5 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg text-center"
                      />
                    </div>

                    {/* Minggu / Libur */}
                    <div className="p-3 bg-red-50/60 rounded-xl border border-red-100 flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-red-600 uppercase">MINGGU / LIBUR</span>
                        <span className="w-2 h-2 rounded-full bg-red-500"></span>
                      </div>
                      <div className="w-full py-1.5 text-xs font-semibold text-red-600 bg-red-100/70 border border-red-200 rounded-lg text-center">
                        Tutup
                      </div>
                    </div>

                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 mb-1 text-slate-700">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                    <label className="text-xs font-semibold">Catatan Tambahan Pengambilan Barang</label>
                  </div>
                  <input
                    type="text"
                    defaultValue="Pengambilan pesanan langsung di gudang dilayani hingga pukul 16.00 WIB setiap hari kerja."
                    className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Logo & Media Brand + Kontak & WA + Media Sosial */}
          <div className="lg:col-span-5 flex flex-col gap-6">

            {/* CARD 3: Logo Toko & Media Brand */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-start gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Logo Toko & Media Brand</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Logo resmi yang tampil di header website publik, katalog, dan struk.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {/* Main Logo */}
                <div className="flex items-center gap-4 p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                  <div className="w-20 h-20 rounded-xl bg-[#0b1528] flex flex-col items-center justify-center text-white shrink-0 p-2 text-center shadow-inner">
                    <Store className="w-8 h-8 text-amber-400" />
                    <span className="text-[9px] font-bold tracking-wider uppercase mt-1">CAESAR'S</span>
                    <span className="text-[7px] text-slate-400">COMMERCE</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-slate-800 mb-0.5">Logo Toko Utama (Dark / Light)</h4>
                    <p className="text-[11px] text-slate-400 leading-tight mb-2.5">
                      Gunakan format file PNG transparan atau SVG vektor (512 x 512 px, maks 2MB).
                    </p>
                    <div className="flex items-center gap-2">
                      <button className="px-3 py-1.5 bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-semibold rounded-lg shadow-sm transition">
                        Unggah Logo Baru
                      </button>
                      <button className="text-red-500 hover:text-red-700 text-xs font-semibold px-2 py-1 transition">
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>

                {/* Favicon */}
                <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 bg-slate-50/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#0b1528] flex items-center justify-center text-amber-400 shrink-0">
                      <Store className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">Favicon Tab Browser</h4>
                      <p className="text-[11px] text-slate-400">Ukuran standar 32 x 32 px (.ico, .png)</p>
                    </div>
                  </div>
                  <button className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition shrink-0">
                    Ganti Favicon
                  </button>
                </div>
              </div>
            </div>

            {/* CARD 4: Kontak Resmi & WhatsApp CS */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-start gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Kontak Resmi & WhatsApp CS</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Jalur komunikasi utama bagi mitra pedagang, reseller, dan pembeli katalog.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">Nomor WhatsApp Utama (Order & Layanan)</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-emerald-600">
                      <MessageCircle className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      defaultValue="+62 812-3456-7890"
                      className="w-full pl-9 pr-3.5 py-2 text-sm bg-blue-50/30 border border-slate-200 rounded-lg text-slate-800 font-semibold focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <p className="text-[11px] text-amber-600 font-medium mt-1">
                    Nomor ini menjadi tujuan otomatis klik tombol Pesan via WhatsApp di seluruh katalog.
                  </p>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">Telepon Kantor / Gudang</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Phone className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      defaultValue="(031) 555-0198"
                      className="w-full pl-9 pr-3.5 py-2 text-sm bg-blue-50/30 border border-slate-200 rounded-lg text-slate-800 font-medium focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">Alamat Email Resmi</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      defaultValue="kontak@caesars-snack.com"
                      className="w-full pl-9 pr-3.5 py-2 text-sm bg-blue-50/30 border border-slate-200 rounded-lg text-slate-800 font-medium focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">Pesan Pembuka Otomatis WhatsApp</label>
                  <textarea
                    rows={2}
                    defaultValue="Halo admin Caesar's Commerce, saya tertarik untuk melihat katalog grosir dan daftar harga kartonan..."
                    className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* CARD 5: Media Sosial & Tautan Eksternal */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-start gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Share2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Media Sosial & Tautan Eksternal</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tautkan saluran promosi resmi untuk memperkuat kredibilitas toko.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">Instagram Resmi</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Camera className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      defaultValue="@caesarscommerce.id"
                      className="w-full pl-9 pr-3.5 py-2 text-sm bg-blue-50/30 border border-slate-200 rounded-lg text-slate-800 font-medium focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <span className="text-[11px] text-slate-400 block mt-1 font-mono">
                    URL Publik: https://instagram.com/caesarscommerce.id
                  </span>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">Facebook / Marketplace (Opsional)</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Globe className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      defaultValue="-"
                      className="w-full pl-9 pr-3.5 py-2 text-sm bg-blue-50/30 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* BOTTOM: PRATINJAU LANGSUNG: FOOTER WEBSITE PUBLIK */}
        <div className="mt-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-amber-600" />
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                PRATINJAU LANGSUNG: FOOTER WEBSITE PUBLIK
              </h3>
            </div>
            <p className="text-xs text-slate-400 italic">
              Pembaruan data di atas otomatis tercermin pada footer website di bawah ini
            </p>
          </div>

          <footer className="bg-[#0b1528] text-slate-300 rounded-2xl overflow-hidden shadow-xl p-6 md:p-10 border border-slate-800">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-slate-800/80">
              
              {/* Col 1: Brand Info */}
              <div className="lg:col-span-4 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-amber-400 shrink-0">
                    <Store className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-base leading-tight">Caesar's Commerce</h4>
                    <p className="text-[11px] text-slate-400 uppercase tracking-wider">GROSIR & DISTRIBUSI SNACK</p>
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
                  Pusat kulakan camilan nusantara tangan pertama terpercaya di Surabaya. Melayani pasokan grosir untuk toko, minimarket, reseller, dan mitra logistik se-Indonesia.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <a href="#" className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition">
                    <Camera className="w-4 h-4" />
                  </a>
                  <a href="#" className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition">
                    <Globe className="w-4 h-4" />
                  </a>
                  <a href="#" className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition">
                    <MessageCircle className="w-4 h-4" />
                  </a>
                </div>
              </div>

              {/* Col 2: Katalog Snack */}
              <div className="lg:col-span-2 flex flex-col gap-3">
                <h5 className="font-bold text-white text-xs uppercase tracking-wider">KATALOG SNACK</h5>
                <ul className="text-xs space-y-2 text-slate-400">
                  <li><a href="#" className="hover:text-white transition">Keripik & Kerupuk</a></li>
                  <li><a href="#" className="hover:text-white transition">Biskuit & Kue Kering</a></li>
                  <li><a href="#" className="hover:text-white transition">Kacang & Biji-bijian</a></li>
                  <li><a href="#" className="hover:text-white transition">Wafer & Cokelat</a></li>
                  <li><a href="#" className="hover:text-white transition">Paket Hemat Grosir</a></li>
                </ul>
              </div>

              {/* Col 3: Gudang & Jam Buka */}
              <div className="lg:col-span-3 flex flex-col gap-3">
                <h5 className="font-bold text-white text-xs uppercase tracking-wider">GUDANG & JAM BUKA</h5>
                <div className="flex items-start gap-2.5 text-xs text-slate-400">
                  <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">Jl. Industri Snack No. 42, Rungkut Industri, Surabaya 60293, Jawa Timur</p>
                </div>
                <div className="flex items-start gap-2.5 text-xs text-slate-400 mt-1">
                  <Clock className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                  <div>
                    <p>Senin - Jumat: 08.00 - 17.00 WIB</p>
                    <p className="mt-0.5">Sabtu: 08.00 - 15.00 WIB</p>
                    <p className="text-red-400 mt-0.5 font-medium">Minggu / Libur Nasional: Tutup</p>
                  </div>
                </div>
              </div>

              {/* Col 4: Layanan Pembeli */}
              <div className="lg:col-span-3 flex flex-col gap-3">
                <h5 className="font-bold text-white text-xs uppercase tracking-wider">LAYANAN PEMBELI</h5>
                <div className="flex items-center gap-2.5 text-xs text-slate-300 font-semibold">
                  <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>+62 812-3456-7890</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-400">
                  <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>(031) 555-0198</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-400">
                  <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>kontak@caesars-snack.com</span>
                </div>

                <div className="mt-2 p-3 rounded-xl bg-slate-800/80 border border-slate-700/60 text-[11px] text-slate-400 leading-tight">
                  Pick-up gudang dilayani s.d. 16.00 WIB setiap hari kerja.
                </div>
              </div>

            </div>

            {/* Sub-footer Copyright */}
            <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
              <p>© 2026 Caesar's Commerce. Seluruh hak cipta dilindungi undang-undang.</p>
              <div className="flex items-center gap-6">
                <a href="#" className="hover:text-white transition">Syarat & Ketentuan Grosir</a>
                <a href="#" className="hover:text-white transition">Kebijakan Privasi</a>
                <a href="#" className="hover:text-white transition">Panduan Pengiriman Armada</a>
              </div>
            </div>
          </footer>
        </div>

      </div>
    </div>
  );
}
