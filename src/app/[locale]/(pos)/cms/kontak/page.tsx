import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import PageHeader from "@/components/pos/PageHeader";
import {
  MessageCircle,
  Save,
  Phone,
  Mail,
  Clock,
  Globe,
  MapPin,
} from "lucide-react";

export default async function EditorKontakPage({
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
          title="Editor Kontak"
          subtitle="Kelola nomor WhatsApp, email, alamat, dan jam operasional yang ditampilkan di halaman kontak website katalog Duo Caesar"
          icon={
            <MessageCircle className="w-5 h-5" />
          }
          action={
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1e293b] hover:bg-slate-800 text-white text-sm font-medium shadow transition-all">
              <Save className="w-4 h-4" />
              <span>Simpan & Publikasikan</span>
            </button>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* LEFT COLUMN: Kontak */}
          <div className="lg:col-span-6 flex flex-col gap-6">

            {/* Card 1: Nomor WhatsApp */}
            <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
              <div className="flex items-start gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-neutral-900 text-base">Nomor WhatsApp</h3>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Nomor utama yang ditampilkan di halaman kontak dan menjadi tujuan tombol CTA.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-neutral-700 mb-1 block">Nomor WhatsApp (Format +62)</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-emerald-600">
                      <MessageCircle className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      defaultValue="+62 812-3456-7890"
                      className="w-full pl-9 pr-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 font-semibold focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <p className="text-[11px] text-amber-600 font-medium mt-1">
                    Nomor ini menjadi tujuan otomatis klik tombol Pesan via WhatsApp di seluruh katalog.
                  </p>
                </div>

                <div>
                  <label className="text-xs font-semibold text-neutral-700 mb-1 block">Telepon Kantor / Gudang</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
                      <Phone className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      defaultValue="(031) 555-0198"
                      className="w-full pl-9 pr-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 font-medium focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-neutral-700 mb-1 block">Alamat Email Resmi</label>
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

                <div>
                  <label className="text-xs font-semibold text-neutral-700 mb-1 block">Pesan Pembuka Otomatis WhatsApp</label>
                  <textarea
                    rows={2}
                    defaultValue="Halo admin Duo Caesar, saya tertarik untuk melihat katalog grosir dan daftar harga kartonan..."
                    className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Card 2: Alamat */}
            <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
              <div className="flex items-start gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-neutral-900 text-base">Alamat Fisik</h3>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Alamat lengkap untuk pengiriman logistik armada dan pick-up mandiri pembeli.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-neutral-700 mb-1 block">Alamat Lengkap Kantor & Gudang Logistik</label>
                  <textarea
                    rows={2}
                    defaultValue="Jl. Tanimbar No. 22, Kota Malang, Jawa Timur"
                    className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-neutral-700 mb-2 block">Jadwal Jam Operasional Gudang</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

                    {/* Senin - Jumat */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-600 uppercase">SENIN - JUMAT</span>
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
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
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                      </div>
                      <input
                        type="text"
                        defaultValue="08.00 - 14.00 WIB"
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
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: CTA */}
          <div className="lg:col-span-6 flex flex-col gap-6">

            {/* Card 3: CTA WhatsApp */}
            <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
              <div className="flex items-start gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-neutral-900 text-base">CTA WhatsApp</h3>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Judul dan deskripsi yang tampil di bagian ajakan pemesanan.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-neutral-700 mb-1 block">Judul CTA</label>
                  <input
                    type="text"
                    defaultValue="Ingin Melakukan Pemesanan?"
                    className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-neutral-700 mb-1 block">Deskripsi CTA</label>
                  <textarea
                    rows={2}
                    defaultValue="Hubungi tim sales kami via WhatsApp untuk katalog terbaru dan penawaran harga terbaik."
                    className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-700 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-neutral-700 mb-1 block">Teks Tombol</label>
                  <input
                    type="text"
                    defaultValue="Chat WhatsApp Sekarang"
                    className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-800 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-neutral-700 mb-1 block">Link WhatsApp</label>
                  <input
                    type="text"
                    defaultValue="https://wa.me/6281234567890"
                    className="w-full px-3.5 py-2 text-sm bg-blue-50/30 border border-neutral-200 rounded-lg text-neutral-600 font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Preview Card */}
            <div className="bg-white rounded-xl border border-neutral-200 shadow-sm p-6">
              <div className="flex items-start gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-neutral-900 text-base">Preview Kontak Website</h3>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Tampilan yang akan muncul di halaman kontak publik.
                  </p>
                </div>
              </div>

              {/* Preview content */}
              <div className="space-y-3">
                <div className="flex items-start gap-2.5 text-xs text-neutral-600">
                  <MessageCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-neutral-800">WhatsApp</div>
                    <div className="font-mono">+62 812-3456-7890</div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 text-xs text-neutral-600">
                  <Mail className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-neutral-800">Email</div>
                    <div className="break-all">duocaesar@gmail.com</div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 text-xs text-neutral-600">
                  <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-neutral-800">Alamat</div>
                    <div>Jl. Tanimbar No. 22, Kota Malang</div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 text-xs text-neutral-600">
                  <Clock className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-neutral-800">Jam Operasional</div>
                    <div className="text-xs">
                      Senin–Jumat: 08.00–17.00 WIB<br />
                      Sabtu: 08.00–14.00 WIB<br />
                      Minggu: 07.00–19.00 WIB
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-neutral-100">
                  <div className="text-sm font-bold text-neutral-900">Ingin Melakukan Pemesanan?</div>
                  <div className="text-xs text-neutral-500 mt-1">
                    Hubungi tim sales kami via WhatsApp untuk katalog terbaru dan penawaran harga terbaik.
                  </div>
                  <a
                    href="https://wa.me/6281234567890"
                    className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-white bg-emerald-500 hover:bg-emerald-600 rounded-md transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Chat WhatsApp Sekarang
                  </a>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}