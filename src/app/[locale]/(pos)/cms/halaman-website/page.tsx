import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import PageHeader from "@/components/pos/PageHeader";
import { getWebsiteSettings } from "@/actions/cms";
import { HalamanWebsiteClient } from "./HalamanWebsiteClient";
import {
  Globe,
  Save,
  Rocket,
  ExternalLink,
  ChevronRight,
  MessagesSquare,
  Mail,
  PlusCircle,
} from "lucide-react";

// Tab content components
function BerandaEditor() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-neutral-900">Hero Section</h3>
          <p className="text-xs text-neutral-500 mt-0.5">
            Banner utama halaman Beranda.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" defaultChecked className="sr-only peer" />
            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-900"></div>
          </label>
          <span className="text-xs text-slate-500">Ditampilkan</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Headline</label>
            <input
              type="text"
              defaultValue="Grosir Snack Lengkap Untuk Usaha & Kebutuhan Anda"
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Deskripsi</label>
            <textarea
              rows={3}
              defaultValue="Pilihan snack terlengkap dari berbagai merek favorit dengan harga grosir terbaik dan stok selalu siap."
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">CTA Text 1</label>
            <input
              type="text"
              defaultValue="Jelajahi Produk"
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">CTA Text 2</label>
            <input
              type="text"
              defaultValue="Hubungi Kami"
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium"
            />
          </div>
        </div>
        <div className="lg:col-span-5 space-y-3">
          <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900 h-48">
            <img
              src="https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=800&q=80"
              alt="Hero Background"
              className="w-full h-full object-cover opacity-80"
            />
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
              <button className="flex-1 bg-white/90 hover:bg-white text-slate-900 text-xs font-semibold py-2 px-3 rounded-lg shadow backdrop-blur-sm flex items-center justify-center gap-1.5 transition">
                Ganti Gambar
              </button>
              <button className="bg-red-500/90 hover:bg-red-600 text-white p-2 rounded-lg shadow backdrop-blur-sm transition">
                Hapus
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200 pt-4 space-y-4">
        <div className="text-sm font-bold text-slate-900">Kategori Produk</div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Judul Section</label>
          <input
            type="text"
            defaultValue="Belanja Berdasarkan Kategori"
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Deskripsi</label>
          <input
            type="text"
            defaultValue="Pilih kategori sesuai kebutuhan stok toko Anda"
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700"
          />
        </div>
      </div>

      <div className="border-t border-slate-200 pt-4 space-y-4">
        <div className="text-sm font-bold text-slate-900">Partner Terbaik</div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Judul</label>
          <input
            type="text"
            defaultValue="Partner Terbaik Untuk Kebutuhan Snack Anda"
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Deskripsi</label>
          <textarea
            rows={3}
            defaultValue="Duo Caesar hadir untuk menyediakan berbagai pilihan snack berkualitas dari merek terkenal dengan harga grosir yang terjangkau."
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700"
          />
        </div>
      </div>

      <div className="border-t border-slate-200 pt-4 space-y-4">
        <div className="text-sm font-bold text-slate-900">Produk Unggulan</div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Visibilitas Section</label>
          <select className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500">
            <option value="true">Tampilkan</option>
            <option value="false">Sembunyikan</option>
          </select>
        </div>
      </div>

      <div className="border-t border-slate-200 pt-4 space-y-4">
        <div className="text-sm font-bold text-slate-900">CTA WhatsApp</div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Judul</label>
          <input
            type="text"
            defaultValue="Butuh Snack untuk Usaha Anda?"
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Deskripsi</label>
          <textarea
            rows={2}
            defaultValue="Hubungi kami sekarang juga via WhatsApp untuk informasi produk, harga, dan pemesanan!"
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700"
          />
        </div>
      </div>

      <div className="border-t border-slate-200 pt-4 space-y-4">
        <div className="text-sm font-bold text-slate-900">Kenapa Memilih Kami?</div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Judul Section</label>
          <input
            type="text"
            defaultValue="Kenapa Memilih Kami?"
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium"
          />
        </div>
      </div>

      <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
        <button className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition">
          Batal
        </button>
        <button className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#1e293b] hover:bg-slate-800 rounded-lg shadow transition">
          <Save className="w-4 h-4" />
          Simpan & Terapkan Perubahan
        </button>
      </div>
    </div>
  );
}

function TentangKamiEditor() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-neutral-900">Hero Banner</h3>
          <p className="text-xs text-neutral-500 mt-0.5">
            Banner utama halaman Tentang Kami.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" defaultChecked className="sr-only peer" />
            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-900"></div>
          </label>
          <span className="text-xs text-slate-500">Ditampilkan</span>
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-700 mb-1 block">Judul</label>
        <input
          type="text"
          defaultValue="Tentang Duo Caesar"
          className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium"
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-700 mb-1 block">Deskripsi</label>
        <textarea
          rows={3}
          defaultValue="Mitra terpercaya Anda untuk kebutuhan grosir makanan ringan premium dan kebutuhan bisnis."
          className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700"
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-700 mb-1 block">Gambar Background</label>
        <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900 h-48">
          <img
            src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1800&q=85"
            alt="Hero Tentang Kami"
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
            <button className="flex-1 bg-white/90 hover:bg-white text-slate-900 text-xs font-semibold py-2 px-3 rounded-lg shadow backdrop-blur-sm flex items-center justify-center gap-1.5 transition">
              Ganti Gambar
            </button>
            <button className="bg-red-500/90 hover:bg-red-600 text-white p-2 rounded-lg shadow backdrop-blur-sm transition">
              Hapus
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200 pt-4 space-y-4">
        <div className="text-sm font-bold text-slate-900">Profil Perusahaan</div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Judul</label>
          <input
            type="text"
            defaultValue="Distributor Snack Terpercaya untuk Bisnis Anda"
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Deskripsi</label>
          <textarea
            rows={3}
            defaultValue="Duo Caesar bukan sekadar pemasok, kami adalah mitra pertumbuhan Anda. Kami hadir sebagai toko snack grosir yang menyediakan beragam produk makanan ringan untuk memenuhi kebutuhan usaha dengan mudah dan efisien."
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700"
          />
        </div>
      </div>

      <div className="border-t border-slate-200 pt-4 space-y-4">
        <div className="text-sm font-bold text-slate-900">Misi Kami</div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Judul</label>
          <input
            type="text"
            defaultValue="Misi Kami"
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Deskripsi</label>
          <textarea
            rows={3}
            defaultValue="Misi kami adalah mendukung pertumbuhan usaha toko ritel, reseller, dan berbagai kebutuhan bisnis lainnya dengan menyediakan pasokan merek-merek terpercaya secara konsisten."
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700"
          />
        </div>
      </div>

      <div className="border-t border-slate-200 pt-4 space-y-4">
        <div className="text-sm font-bold text-slate-900">Nilai Inti</div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Judul</label>
          <input
            type="text"
            defaultValue="Nilai Inti"
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Daftar Nilai</label>
          <textarea
            rows={3}
            defaultValue="Kemudahan, Kualitas Terpercaya, Transparansi"
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700"
          />
        </div>
      </div>

      <div className="border-t border-slate-200 pt-4 space-y-4">
        <div className="text-sm font-bold text-slate-900">CTA Produk</div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Judul</label>
          <input
            type="text"
            defaultValue="Temukan Produk Favorit Anda"
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Deskripsi</label>
          <textarea
            rows={2}
            defaultValue="Jelajahi katalog lengkap kami dan temukan berbagai penawaran menarik untuk mengembangkan bisnis Anda hari ini."
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Teks Tombol</label>
          <input
            type="text"
            defaultValue="Lihat Produk"
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium"
          />
        </div>
      </div>

      <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
        <button className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition">
          Batal
        </button>
        <button className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#1e293b] hover:bg-slate-800 rounded-lg shadow transition">
          <Save className="w-4 h-4" />
          Simpan & Terapkan Perubahan
        </button>
      </div>
    </div>
  );
}

function FAQEditor() {
  const categories = [
    {
      key: "kenali-duo-caesar",
      title: "Kenali Duo Caesar Lebih Dekat",
      questions: [
        {
          key: 1,
          question: "Kapan jam operasional toko?",
          answer: "Toko kami melayani kebutuhan pelanggan pada jam operasional yang telah ditentukan. Untuk memastikan ketersediaan layanan, silakan menuju ke halaman kontak.",
          active: true,
        },
        {
          key: 2,
          question: "Apakah ada minimum belanja?",
          answer: "Tidak ada minimal belanja di toko offline kami, silahkan belanja sesuai dengan kebutuhan anda dan akan kami melayani dengan baik.",
          active: true,
        },
        {
          key: 3,
          question: "Apakah produk lain selain makanan dan minuman?",
          answer: "Untuk saat ini, toko kami baru menyediakan produk makanan dan minuman. Semoga di kedepannya toko kami juga menyediakan barang-barang kebutuhan yang lainnya.",
          active: true,
        },
        {
          key: 4,
          question: "Bagaimana cara mengecek ketersediaan stok?",
          answer: "Pelanggan dapat melihat ketersediaan stok melalui halaman produk, atau menanyakan langsung melalui WhatsApp.",
          active: true,
        },
      ],
    },
    {
      key: "produk-layanan",
      title: "Pertanyaan Seputar Produk & Layanan",
      questions: [
        {
          key: 5,
          question: "Bagaimana cara melakukan pembelian?",
          answer: "Pelanggan dapat mengunjungi langsung toko offline kami di alamat yang tertera, atau memesan melalui WhatsApp apabila alamat memungkinkan.",
          active: true,
        },
        {
          key: 6,
          question: "Bagaimana proses pemesanan via WhatsApp?",
          answer: "Hubungi nomor WhatsApp kami dan informasikan produk serta jumlah yang ingin dipesan. Tim kami akan membantu memproses pesanan dan memberikan informasi selanjutnya.",
          active: true,
        },
        {
          key: 7,
          question: "Apakah semua orang dapat memesan via WhatsApp?",
          answer: "Tidak, pemesanan melalui WhatsApp hanya dapat dilakukan apabila alamat pemesan <5km",
          active: true,
        },
        {
          key: 8,
          question: "Bagaimana dengan sistem pengiriman?",
          answer: "Pengiriman akan dilakukan langsung oleh pemilik toko, sehingga proses pengantaran dapat dijamin keamanannya.",
          active: false,
        },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      {categories.map((category, catIndex) => (
        <div key={category.key} className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-neutral-900">
                Kategori {catIndex + 1}: {category.title}
              </h4>
              <p className="text-xs text-neutral-500 mt-0.5">
                {category.questions.filter((q) => q.active).length} pertanyaan aktif
              </p>
            </div>
            <button className="px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md transition-colors">
              Edit Kategori
            </button>
          </div>

          <div className="space-y-3">
            {category.questions.map((q) => (
              <div key={q.key} className="border border-neutral-200 rounded-lg p-4 bg-white">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-neutral-400 mb-1">
                      Pertanyaan #{q.key}
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700 mb-1 block">Pertanyaan</label>
                      <input
                        type="text"
                        defaultValue={q.question}
                        className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800"
                      />
                    </div>
                    <div className="mt-2">
                      <label className="text-xs font-semibold text-slate-700 mb-1 block">Jawaban</label>
                      <textarea
                        rows={2}
                        defaultValue={q.answer}
                        className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked={q.active} className="sr-only peer" />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-900"></div>
                    </label>
                    <span className="text-xs text-slate-500">{q.active ? "Aktif" : "Nonaktif"}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button className="px-4 py-2 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md transition-colors flex items-center gap-2">
            <PlusCircle className="w-4 h-4" />
            Tambah Pertanyaan
          </button>
        </div>
      ))}

      <button className="w-full border border-dashed border-neutral-300 hover:border-neutral-400 text-neutral-600 text-xs font-semibold py-2.5 rounded-lg flex items-center justify-center gap-1.5 bg-white transition">
        <PlusCircle className="w-4 h-4" />
        Tambah Kategori FAQ
      </button>

      <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
        <button className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition">
          Batal
        </button>
        <button className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#1e293b] hover:bg-slate-800 rounded-lg shadow transition">
          <Save className="w-4 h-4" />
          Simpan & Terapkan Perubahan
        </button>
      </div>
    </div>
  );
}

function KontakEditor() {
  return (
    <div className="space-y-4">
      <div>
        <label className="text-xs font-semibold text-slate-700 mb-1 block">Nomor WhatsApp</label>
        <input
          type="text"
          defaultValue="+62 812-3456-7890"
          className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium"
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-700 mb-1 block">Email</label>
        <input
          type="email"
          defaultValue="duocaesar@gmail.com"
          className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium"
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-700 mb-1 block">Alamat</label>
        <textarea
          rows={2}
          defaultValue="Jl. Tanimbar No. 22, Kota Malang"
          className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700"
        />
      </div>

      <div>
        <div className="text-xs font-semibold text-slate-700 mb-2">Jam Operasional</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Senin–Jumat</label>
            <input
              type="text"
              defaultValue="08.00–17.00 WIB"
              className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Sabtu</label>
            <input
              type="text"
              defaultValue="08.00–14.00 WIB"
              className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Minggu</label>
            <input
              type="text"
              defaultValue="07.00–19.00 WIB"
              className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-700 mb-1 block">Teks CTA</label>
        <input
          type="text"
          defaultValue="Ingin Melakukan Pemesanan?"
          className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium"
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-700 mb-1 block">Teks Tombol</label>
        <input
          type="text"
          defaultValue="Chat WhatsApp Sekarang"
          className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium"
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-700 mb-1 block">Link WhatsApp</label>
        <input
          type="text"
          defaultValue="https://wa.me/6281234567890"
          className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-600 font-mono"
        />
      </div>

      <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
        <button className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition">
          Batal
        </button>
        <button className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#1e293b] hover:bg-slate-800 rounded-lg shadow transition">
          <Save className="w-4 h-4" />
          Simpan & Terapkan Perubahan
        </button>
      </div>
    </div>
  );
}

function HalamanWebsitePageInner({ locale, tab }: { locale: string; tab: string }) {
  const tabs = [
    { key: "beranda", title: "Beranda", icon: Globe },
    { key: "tentang-kami", title: "Tentang Kami", icon: ChevronRight },
    { key: "faq", title: "FAQ", icon: MessagesSquare },
    { key: "kontak", title: "Kontak", icon: Mail },
  ];

  const activeTab = tabs.find((t) => t.key === tab) || tabs[0];
  const ActiveIcon = activeTab.icon;

  return (
    <div className="p-4 md:p-6 min-w-0">
      <div className="max-w-6xl mx-auto flex flex-col gap-6 min-w-0">

        <PageHeader
          title="Halaman Website"
          subtitle="Kelola seluruh halaman katalog publik Duo Caesar melalui satu tempat: Beranda, Tentang Kami, FAQ, dan Kontak"
          icon={<ActiveIcon className="w-5 h-5" />}
          action={
            <a
              href={`/${locale}`}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-sm font-medium shadow-sm transition-all"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Pratinjau Website</span>
            </a>
          }
        />

        <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
          <div className="flex items-center gap-1 px-3 py-2 border-b border-neutral-100 overflow-x-auto">
            {tabs.map((t) => {
              const Icon = t.icon;
              const isActive = tab === t.key;
              return (
                <a
                  key={t.key}
                  href={`/${locale}/cms/halaman-website?tab=${t.key}`}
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

          <div className="p-5">
            {tab === "beranda" && <BerandaEditor />}
            {tab === "tentang-kami" && <TentangKamiEditor />}
            {tab === "faq" && <FAQEditor />}
            {tab === "kontak" && <KontakEditor />}
          </div>
        </div>

      </div>
    </div>
  );
}

export default async function HalamanWebsitePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { locale } = await params;
  const { tab = "beranda" } = await searchParams;
  const session = await getSession();

  if (!session) {
    redirect(`/${locale}/login`);
  }

  // Admin only for CMS
  if (session.role !== "admin") {
    redirect(`/${locale}/dashboard`);
  }

  const initialSettings = await getWebsiteSettings();

  return <HalamanWebsiteClient locale={locale} tab={tab} initialSettings={initialSettings} />;
}