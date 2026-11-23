import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import PageHeader from "@/components/pos/PageHeader";
import {
  MessagesSquare,
  Save,
  Trash2,
  PlusCircle,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  GripVertical,
  Search,
  CircleCheck,
} from "lucide-react";
import { StatusBadge, ContentCard, ConfirmationModal, ToastNotification } from "@/components/cms/CMSSharedComponents";

export default async function EditorFAQPage({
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
    {
      key: "kenali-duo-caesar",
      title: "Kenali Duo Caesar Lebih Dekat",
      questions: [
        {
          key: 1,
          question: "Kapan jam operasional toko?",
          answer: "Toko kami melayani kebutuhan pelanggan pada jam operasional yang telah ditentukan. Untuk memastikan ketersediaan layanan, silakan menuju ke halaman kontak.",
          status: "Published" as const,
        },
        {
          key: 2,
          question: "Apakah ada minimum belanja?",
          answer: "Tidak ada minimal belanja di toko offline kami, silahkan belanja sesuai dengan kebutuhan anda dan akan kami melayani dengan baik.",
          status: "Published" as const,
        },
        {
          key: 3,
          question: "Apakah ada produk lain selain makanan dan minuman?",
          answer: "Untuk saat ini, toko kami baru menyediakan produk makanan dan minuman. Semoga di kedepannya toko kami juga menyediakan barang-barang kebutuhan yang lainnya.",
          status: "Published" as const,
        },
        {
          key: 4,
          question: "Bagaimana cara mengecek ketersediaan stok?",
          answer: "Pelanggan dapat melihat ketersediaan stok melalui halaman produk, atau menanyakan langsung melalui WhatsApp.",
          status: "Published" as const,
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
          status: "Published" as const,
        },
        {
          key: 6,
          question: "Bagaimana proses pemesanan via WhatsApp?",
          answer: "Hubungi nomor WhatsApp kami dan informasikan produk serta jumlah yang ingin dipesan. Tim kami akan membantu memproses pesanan dan memberikan informasi selanjutnya.",
          status: "Published" as const,
        },
        {
          key: 7,
          question: "Apakah semua orang dapat memesan via WhatsApp?",
          answer: "Tidak, pemesanan melalui WhatsApp hanya dapat dilakukan apabila alamat pemesan <5km",
          status: "Published" as const,
        },
        {
          key: 8,
          question: "Bagaimana dengan sistem pengiriman?",
          answer: "Pengiriman akan dilakukan langsung oleh pemilik toko, sehingga proses pengantaran dapat dijamin keamanannya.",
          status: "Draft" as const,
        },
      ],
    },
  ];

  return (
    <div className="p-4 md:p-6 min-w-0">
      <div className="max-w-6xl mx-auto flex flex-col gap-6 min-w-0">

        <PageHeader
          title="Editor FAQ"
          subtitle="Kelola pertanyaan umum yang ditampilkan di halaman FAQ website katalog Duo Caesar"
          icon={
            <MessagesSquare className="w-5 h-5" />
          }
          action={
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1e293b] hover:bg-slate-800 text-white text-sm font-medium shadow transition-all">
              <Save className="w-4 h-4" />
              <span>Simpan & Publikasikan</span>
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
              placeholder="Cari pertanyaan atau jawaban FAQ..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-neutral-50/50 border border-neutral-200 rounded-md focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Category sections */}
        <div className="space-y-6">
          {categories.map((category, categoryIndex) => (
            <div key={category.key} className="space-y-3">

              {/* Category header */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <GripVertical className="w-4 h-4 text-neutral-300 cursor-grab" />
                  <h3 className="font-bold text-neutral-900 text-base">
                    Kategori {categoryIndex + 1}: {category.title}
                  </h3>
                  <span className="bg-blue-50 text-blue-600 border border-blue-100 text-[11px] font-medium px-2 py-0.5 rounded">
                    {category.questions.length} Pertanyaan
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button className="px-3 py-1.5 text-xs font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-md transition-colors flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5" />
                    Preview
                  </button>
                </div>
              </div>

              {/* Questions list */}
              <div className="space-y-3">
                {category.questions.map((q) => (
                  <div key={q.key} className="bg-white border border-neutral-200 rounded-lg shadow-sm overflow-hidden">
                    <div className="flex items-start justify-between gap-4 p-4 bg-neutral-50/50">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <GripVertical className="w-4 h-4 text-neutral-300 mt-0.5 cursor-grab shrink-0" />
                        <div className="min-w-0 flex-1">
                          <h4 className="font-semibold text-neutral-900 text-sm line-clamp-1">
                            {q.question}
                          </h4>
                          <p className="text-xs text-neutral-500 mt-1 line-clamp-2">{q.answer}</p>
                          <div className="flex items-center gap-3 mt-2 text-[11px] text-neutral-400">
                            <span>Q#{q.key}</span>
                            <span>•</span>
                            <span>Status: {q.status === "Published" ? "Aktif" : "Draft"}</span>
                            <span>•</span>
                            <span>Kategori: {category.title}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <StatusBadge status={q.status as any} />
                        <button className="p-1.5 text-neutral-400 hover:text-neutral-600 rounded-md transition-colors">
                          <ChevronUp className="w-4 h-4" />
                        </button>
                        <button className="p-1.5 text-neutral-400 hover:text-neutral-600 rounded-md transition-colors">
                          <ChevronDown className="w-4 h-4" />
                        </button>
                        <button className="p-1.5 text-neutral-400 hover:text-neutral-600 rounded-md transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add question button */}
              <div className="flex items-center gap-3">
                <button className="px-4 py-2 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md transition-colors flex items-center gap-2">
                  <PlusCircle className="w-4 h-4" />
                  Tambah Pertanyaan Baru di {category.title}
                </button>
              </div>

            </div>
          ))}
        </div>

        {/* Add category */}
        <div className="border border-dashed border-neutral-300 rounded-xl p-4">
          <button className="w-full border border-dashed border-neutral-300 hover:border-neutral-400 text-neutral-600 text-xs font-semibold py-2.5 rounded-lg flex items-center justify-center gap-1.5 bg-white transition">
            <PlusCircle className="w-4 h-4" />
            Tambah Kategori FAQ Baru
          </button>
        </div>

      </div>
    </div>
  );
}
