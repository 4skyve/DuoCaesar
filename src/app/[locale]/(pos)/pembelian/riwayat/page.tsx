import { getTranslations } from "next-intl/server";
import { getSession } from "@/lib/auth";
import { getPurchases } from "@/actions/purchase";
import { redirect } from "next/navigation";
import Link from "next/link";
import PurchaseHistoryTable from "./components/PurchaseHistoryTable";

export default async function RiwayatPembelianPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<{ page?: string; startDate?: string; endDate?: string; status?: string }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  const session = await getSession();

  if (!session) {
    redirect(`/${locale}/login`);
  }

  if (session.role !== "admin") {
    redirect(`/${locale}/dashboard`);
  }

  const page = parseInt(sp?.page || "1");
  const startDate = sp?.startDate;
  const endDate = sp?.endDate;
  const status = sp?.status;

  const purchases = await getPurchases({ 
    page, 
    perPage: 15, 
    startDate, 
    endDate,
    status 
  });

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-neutral-400 uppercase tracking-wider">
              <span>Logistik & Pengadaan</span>
              <span>•</span>
              <span>Inventori Masuk</span>
            </div>
            <h1 className="text-3xl font-bold text-primary-800">Riwayat Pembelian</h1>
            <p className="text-neutral-500 text-sm">Daftar transaksi stok masuk dan retur ke supplier</p>
          </div>
          
          <Link
            href={`/${locale}/pembelian`}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary-900 text-white rounded-xl text-sm font-bold hover:bg-primary-800 transition shadow-sm"
          >
            <span className="text-lg">+</span>
            Catat Pembelian Baru
          </Link>
        </div>

        <PurchaseHistoryTable
          purchases={purchases}
          locale={locale}
          filters={{ startDate, endDate }}
        />
      </div>
    </div>
  );
}
