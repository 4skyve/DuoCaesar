import { getTranslations } from "next-intl/server";
import { getSession } from "@/lib/auth";
import { getPurchases } from "@/actions/purchase";
import { redirect } from "next/navigation";
import Link from "next/link";
import PurchaseHistoryTable from "./components/PurchaseHistoryTable";
import PageHeader from "@/components/pos/PageHeader";
import { History } from "lucide-react";

export default async function RiwayatPembelianPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<{ page?: string; startDate?: string; endDate?: string; status?: string; sort?: string; q?: string }>;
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
  const sort = sp?.sort;
  const q = sp?.q;

  const purchases = await getPurchases({ 
    page, 
    perPage: 20, 
    startDate, 
    endDate,
    status,
    sort,
    q,
  });

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <PageHeader
          title="Riwayat Pembelian"
          subtitle="Daftar transaksi stok masuk dan retur ke supplier"
          icon={<History className="w-7 h-7 text-[#182235]" />}
          action={
            <Link
              href={`/${locale}/pembelian`}
              className="flex items-center gap-2 px-5 py-2.5 bg-primary-900 text-white rounded-xl text-sm font-bold hover:bg-primary-800 transition shadow-sm"
            >
              <span className="text-lg">+</span>
              Catat Pembelian Baru
            </Link>
          }
        />

        <PurchaseHistoryTable
          purchases={purchases}
          locale={locale}
          filters={{ startDate, endDate, status, q }}
          sort={sort}
        />
      </div>
    </div>
  );
}
