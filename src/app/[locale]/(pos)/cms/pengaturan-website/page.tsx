import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import PageHeader from "@/components/pos/PageHeader";
import {
  Globe,
  Save,
  Image as ImageIcon,
  Mail,
  Phone,
  Camera,
  Share2,
  Search,
  ChevronUp,
  ChevronDown,
  GripVertical,
  Eye,
  Trash2,
  PlusCircle,
} from "lucide-react";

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

  // Admin only for CMS
  if (session.role !== "admin") {
    redirect(`/${locale}/dashboard`);
  }

  const tabs = [
    { key: "identitas", title: "Identitas Website", icon: Globe },
    { key: "navigasi", title: "Navigasi", icon: ChevronUp },
    { key: "footer", title: "Footer", icon: Share2 },
    { key: "seo", title: "SEO & Metadata", icon: Search },
  ];

  const activeTab = tabs.find((t) => t.key === tab) || tabs[0];
  const ActiveIcon = activeTab.icon;

  return (
    <div className="p-4 md:p-6 min-w-0">
      <div className="max-w-6xl mx-auto flex flex-col gap-6 min-w-0">

        <PageHeader
          title="Pengaturan Website"
          subtitle="Kelola identitas, navigasi header, footer, dan SEO metadata website katalog Duo Caesar"
          icon={
            <ActiveIcon className="w-5 h-5" />
          }
          action={
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1e293b] hover:bg-slate-800 text-white text-sm font-medium shadow transition-all">
              <Save className="w-4 h-4" />
              <span>Simpan Pengaturan</span>
            </button>
          }
        />

        {/* Tabs */}
        <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
          <div className="flex items-center gap-1 px-3 py-2 border-b border-neutral-100 overflow-x-auto">
            {tabs.map((t) => {
              const Icon = t.icon;
              const isActive = tab === t.key;
              return (
                <a
                  key={t.key}
                  href={`/${locale}/cms/pengaturan-website?tab=${t.key}`}
                  className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                    isActive
                      ? "bg-[#1F416B] text-white"
                      : "text-neutral-600 hover:text-neutral-800 hover:bg-neutral-50"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{t.title}</span>
                </a>
              );
            })}
          </div>

          {/* Tab content */}
          <div className="p-5">

            {/* Tab 1: Identitas Website */}
            {activeTab.key === "identitas" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                  {/* Left: Identitas & Meta */}
                  <div className="lg:col-span-7 flex flex-col gap-6">
                    <div className="bg-white border border-neutral-200 rounded-xl p-6">
                      <div className="flex items-start gap-3 mb-5">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                          <Globe className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-neutral-900 text-base">Identitas & Meta Website</h3>
                          <p className="text-xs text-neutral-500 mt-0.5">
                            Konfigurasi nama toko publik dan kata kunci SEO untuk optimasi pencarian pembeli grosir.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <label className="text-xs font-semibold text-neutral-700">Nama Website</label>
                            <span className="text-[11px] text-neutral-400">Tampil di header & metadata</span>
                          </div>
                          <input
                            type="text"
                            defaultValue="Duo Caesar"
                            className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 font-medium focus:outline-none focus:border-blue-500"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-neutral-700 mb-1 block">Tagline / Slogan</label>
                          <input
                            type="text"
                            defaultValue="Snack Lengkap, Harga Bersahabat"
                            className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 font-medium focus:outline-none focus:border-blue-500"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-neutral-700 mb-1 block">Bahasa Website</label>
                          <select className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500">
                            <option value="id">Indonesia</option>
                            <option value="en">English</option>
                          </select>
                          <p className="text-[11px] text-neutral-400 mt-1">
                            Pilih bahasa utama untuk konten website katalog.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Logo & Favicon */}
                    <div className="bg-white border border-neutral-200 rounded-xl p-6">
                      <div className="flex items-start gap-3 mb-5">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                          <ImageIcon className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-neutral-900 text-base">Logo & Favicon</h3>
                          <p className="text-xs text-neutral-500 mt-0.5">
                            Logo resmi yang tampil di header website publik, katalog, dan struk.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        {/* Main Logo */}
                        <div className="flex items-center gap-4 p-4 rounded-xl border border-neutral-200 bg-neutral-50/50">
                          <div className="w-20 h-20 rounded-xl bg-[#0b1528] flex flex-col items-center justify-center text-white shrink-0 p-2 text-center shadow-inner">
                            <div className="w-10 h-10 rounded bg-blue-600 flex items-center justify-center text-white">
                              <Globe className="w-5 h-5" />
                            </div>
                            <span className="text-[10px] font-bold tracking-wider uppercase mt-1">DUO CAESAR</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-bold text-neutral-800 mb-0.5">Logo Utama (Dark / Light)</h4>
                            <p className="text-[11px] text-neutral-400 leading-tight mb-2.5">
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
                        <div className="flex items-center justify-between p-3.5 rounded-xl border border-neutral-200 bg-neutral-50/50">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-[#0b1528] flex items-center justify-center text-white shrink-0">
                              <Globe className="w-5 h-5" />
                            </div>
                            <div>
                              <h4 className="text-xs font-bold text-neutral-800">Favicon Tab Browser</h4>
                              <p className="text-[11px] text-neutral-400">Ukuran standar 32 x 32 px (.ico, .png)</p>
                            </div>
                          </div>
                          <button className="px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-semibold rounded-lg transition shrink-0">
                            Ganti Favicon
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right: Logo & Media Brand + Kontak & WA + Media Sosial */}
                  <div className="lg:col-span-5 flex flex-col gap-6">

                    {/* Kontak Resmi & WhatsApp CS */}
                    <div className="bg-white border border-neutral-200 rounded-xl p-6">
                      <div className="flex items-start gap-3 mb-5">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                          <Phone className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-neutral-900 text-base">Kontak Resmi & WhatsApp</h3>
                          <p className="text-xs text-neutral-500 mt-0.5">
                            Jalur komunikasi utama bagi mitra, reseller, dan pembeli katalog.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="text-xs font-semibold text-neutral-700 mb-1 block">Nomor WhatsApp</label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-emerald-600">
                              <Phone className="w-4 h-4" />
                            </div>
                            <input
                              type="text"
                              defaultValue="+62 812-3456-7890"
                              className="w-full pl-9 pr-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 font-semibold focus:outline-none focus:border-blue-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-neutral-700 mb-1 block">Alamat Email</label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
                              <Mail className="w-4 h-4" />
                            </div>
                            <input
                              type="email"
                              defaultValue="duocaesar@gmail.com"
                              className="w-full pl-9 pr-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 font-medium focus:outline-none focus:border-blue-500"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Media Sosial */}
                    <div className="bg-white border border-neutral-200 rounded-xl p-6">
                      <div className="flex items-start gap-3 mb-5">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                          <Share2 className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-neutral-900 text-base">Media Sosial</h3>
                          <p className="text-xs text-neutral-500 mt-0.5">
                            Tautkan saluran promosi resmi untuk memperkuat kredibilitas toko.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="text-xs font-semibold text-neutral-700 mb-1 block">Instagram</label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
                              <Camera className="w-4 h-4" />
                            </div>
                            <input
                              type="text"
                              defaultValue="@duocaesar"
                              className="w-full pl-9 pr-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 font-medium focus:outline-none focus:border-blue-500"
                            />
                          </div>
                          <span className="text-[11px] text-neutral-400 block mt-1 font-mono">
                            URL: https://instagram.com/duocaesar
                          </span>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-neutral-700 mb-1 block">Facebook</label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
                              <Share2 className="w-4 h-4" />
                            </div>
                            <input
                              type="text"
                              defaultValue="Duo Caesar"
                              className="w-full pl-9 pr-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 font-medium focus:outline-none focus:border-blue-500"
                            />
                          </div>
                          <span className="text-[11px] text-neutral-400 block mt-1 font-mono">
                            URL: https://facebook.com/duocaesar
                          </span>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Navigasi */}
            {activeTab.key === "navigasi" && (
              <div className="space-y-6">
                <div className="bg-white border border-neutral-200 rounded-xl p-6">
                  <div className="flex items-start gap-3 mb-5">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <ChevronUp className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-neutral-900 text-base">Navigasi Header</h3>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        Atur urutan, label, dan visibilitas menu yang tampil di header website katalog.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {[
                      { key: 1, label: "Beranda", link: "/", isVisible: true },
                      { key: 2, label: "Produk", link: "/katalog", isVisible: true },
                      { key: 3, label: "FAQ", link: "/faq", isVisible: true },
                      { key: 4, label: "Tentang Kami", link: "/tentang-kami", isVisible: true },
                      { key: 5, label: "Kontak", link: "/kontak", isVisible: true },
                    ].map((item) => (
                      <div key={item.key} className="flex items-center justify-between gap-4 p-4 rounded-lg bg-neutral-50/50 border border-neutral-200/60">
                        <div className="flex items-center gap-3">
                          <GripVertical className="w-4 h-4 text-neutral-300 cursor-grab" />
                          <div className="flex-1">
                            <div className="flex items-center gap-3">
                              <input
                                type="text"
                                defaultValue={item.label}
                                className="w-40 px-3 py-1.5 text-sm bg-white border border-neutral-200 rounded-lg text-neutral-800 font-medium focus:outline-none focus:border-blue-500"
                              />
                              <span className="text-xs text-neutral-400 font-mono">{item.link}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" defaultChecked={item.isVisible} className="sr-only peer" />
                            <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-neutral-900"></div>
                          </label>
                          <button className="p-1 text-neutral-400 hover:text-neutral-600 rounded">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}

                    <button className="w-full border border-dashed border-neutral-300 hover:border-neutral-400 text-neutral-600 text-xs font-semibold py-2.5 rounded-lg flex items-center justify-center gap-1.5 bg-white transition">
                      <PlusCircle className="w-4 h-4" />
                      Tambah Menu Navigasi
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Footer */}
            {activeTab.key === "footer" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-xl p-6">
                    <div className="flex items-start gap-3 mb-5">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <Share2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-neutral-900 text-base">Footer Website</h3>
                        <p className="text-xs text-neutral-500 mt-0.5">
                          Edit konten yang tampil di bagian bawah website katalog.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="text-xs font-semibold text-neutral-700 mb-1 block">Deskripsi Perusahaan</label>
                        <textarea
                          rows={3}
                          defaultValue="Partner terpercaya untuk stok grosir snack dan kebutuhan warung Anda."
                          className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-neutral-700 mb-1 block">Teks Copyright</label>
                        <input
                          type="text"
                          defaultValue="Seluruh hak cipta dilindungi."
                          className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-neutral-700 mb-1 block">Kebijakan Privasi</label>
                        <input
                          type="text"
                          defaultValue="https://duocaesar.com/kebijakan-privasi"
                          className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-600 font-mono focus:outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-neutral-700 mb-1 block">Syarat & Ketentuan</label>
                        <input
                          type="text"
                          defaultValue="https://duocaesar.com/syarat-ketentuan"
                          className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-600 font-mono focus:outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-white border border-neutral-200 rounded-xl p-6">
                    <div className="flex items-start gap-3 mb-5">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <Eye className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-neutral-900 text-base">Pratinjau Footer</h3>
                        <p className="text-xs text-neutral-500 mt-0.5">
                          Tampilan footer yang akan muncul di website publik.
                        </p>
                      </div>
                    </div>

                    {/* Preview */}
                    <div className="bg-[#0b1528] rounded-xl p-5 text-neutral-300 text-xs space-y-4">
                      <div>
                        <div className="text-white font-bold text-sm mb-1">Duo Caesar</div>
                        <div className="text-neutral-400">Pusat Grosir Snack Berkualitas</div>
                      </div>
                      <div>
                        <div className="text-neutral-500 text-[11px] mb-2">NAVIGASI</div>
                        <div className="space-y-1">
                          <div className="hover:text-white cursor-pointer">Beranda</div>
                          <div className="hover:text-white cursor-pointer">Produk</div>
                          <div className="hover:text-white cursor-pointer">FAQ</div>
                          <div className="hover:text-white cursor-pointer">Tentang Kami</div>
                          <div className="hover:text-white cursor-pointer">Kontak</div>
                        </div>
                      </div>
                      <div className="text-neutral-500 text-[11px]">
                        © 2026 Duo Caesar. Seluruh hak cipta dilindungi.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 4: SEO & Metadata */}
            {activeTab.key === "seo" && (
              <div className="space-y-6">
                <div className="bg-white border border-neutral-200 rounded-xl p-6">
                  <div className="flex items-start gap-3 mb-5">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <Search className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-neutral-900 text-base">SEO & Metadata</h3>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        Optimalkan kata kunci, judul, dan metadata untuk mesin pencari.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {/* Beranda */}
                    <div>
                      <h4 className="text-xs font-bold text-neutral-700 uppercase tracking-wider mb-3">Beranda</h4>
                      <div className="space-y-3">
                        <div>
                          <label className="text-xs font-semibold text-neutral-700 mb-1 block">Meta Title</label>
                          <input
                            type="text"
                            defaultValue="Duo Caesar — Pusat Grosir Snack & Kebutuhan Warung"
                            className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-neutral-700 mb-1 block">Meta Description</label>
                          <textarea
                            rows={2}
                            defaultValue="Duo Caesar menyediakan pilihan snack terlengkap dari berbagai merek favorit dengan harga grosir terbaik dan stok selalu siap untuk kebutuhan warung Anda."
                            className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-700 focus:outline-none focus:border-blue-500"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-neutral-700 mb-1 block">URL Slug</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              defaultValue="/"
                              className="flex-1 px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-600 font-mono focus:outline-none focus:border-blue-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-neutral-700 mb-1 block">Open Graph Image</label>
                          <div className="relative rounded-xl overflow-hidden border border-neutral-200 bg-neutral-900 h-32">
                            <img
                              src="https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=800&q=80"
                              alt="Open Graph"
                              className="w-full h-full object-cover opacity-80"
                            />
                            <button className="absolute bottom-3 left-3 bg-white/90 hover:bg-white text-neutral-900 text-xs font-semibold py-1.5 px-3 rounded-lg shadow backdrop-blur-sm transition">
                              Ganti Gambar
                            </button>
                          </div>
                        </div>

                        {/* Preview */}
                        <div>
                          <label className="text-xs font-semibold text-neutral-700 mb-1 block">Pratinjau Hasil Pencarian</label>
                          <div className="p-4 rounded-lg bg-neutral-50 border border-neutral-200">
                            <div className="text-xs font-mono text-emerald-700">duocaesar.com</div>
                            <div className="text-sm font-bold text-blue-700 mt-1">
                              Duo Caesar — Pusat Grosir Snack & Kebutuhan Warung
                            </div>
                            <div className="text-xs text-neutral-500 mt-1">
                              Duo Caesar menyediakan pilihan snack terlengkap dari berbagai merek favorit dengan harga grosir terbaik dan stok selalu siap untuk kebutuhan warung Anda.
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Tentang Kami */}
                    <div>
                      <h4 className="text-xs font-bold text-neutral-700 uppercase tracking-wider mb-3">Tentang Kami</h4>
                      <div className="space-y-3">
                        <div>
                          <label className="text-xs font-semibold text-neutral-700 mb-1 block">Meta Title</label>
                          <input
                            type="text"
                            defaultValue="Tentang Duo Caesar — Distributor Snack Terpercaya"
                            className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>
                    </div>

                    {/* FAQ */}
                    <div>
                      <h4 className="text-xs font-bold text-neutral-700 uppercase tracking-wider mb-3">FAQ</h4>
                      <div className="space-y-3">
                        <div>
                          <label className="text-xs font-semibold text-neutral-700 mb-1 block">Meta Title</label>
                          <input
                            type="text"
                            defaultValue="FAQ — Duo Caesar Grosir"
                            className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Kontak */}
                    <div>
                      <h4 className="text-xs font-bold text-neutral-700 uppercase tracking-wider mb-3">Kontak</h4>
                      <div className="space-y-3">
                        <div>
                          <label className="text-xs font-semibold text-neutral-700 mb-1 block">Meta Title</label>
                          <input
                            type="text"
                            defaultValue="Kontak — Hubungi Duo Caesar"
                            className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}