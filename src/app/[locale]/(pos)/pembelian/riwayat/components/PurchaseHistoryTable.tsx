"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, RotateCcw, Search, Calendar, RefreshCcw, Filter, ShoppingCart, CheckCircle2, AlertCircle, XCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { cancelPurchase } from "@/actions/purchase";

interface Purchase {
  id: string;
  purchaseNumber: string;
  supplier: { name: string; type: string };
  total: number;
  createdAt: Date;
  status: string;
  items: any[];
}

interface PurchaseHistoryTableProps {
  purchases: { 
    items: Purchase[]; 
    total: number; 
    page: number; 
    perPage: number; 
    totalPages: number;
    stats?: {
      currentMonthTotal: number;
      percentageChange: number;
      activeCount: number;
      cancelledCount: number;
      returnedPOCount: number;
      totalReturnedNominal: number;
    };
  };
  locale: string;
  filters?: { startDate?: string; endDate?: string; status?: string };
}

export default function PurchaseHistoryTable({ purchases, locale, filters }: PurchaseHistoryTableProps) {
  const router = useRouter();
  const [isRefunding, setIsRefunding] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(filters?.status || "Semua Status");
  const [startDate, setStartDate] = useState(filters?.startDate || "");
  const [endDate, setEndDate] = useState(filters?.endDate || "");

  function formatRupiah(amount: number) {
    return new Intl.NumberFormat("id-ID").format(amount);
  }

  function formatDate(date: Date) {
    const d = new Date(date);
    return {
      date: d.toLocaleDateString("id-ID", { day: '2-digit', month: '2-digit', year: 'numeric' }),
      time: d.toLocaleTimeString("id-ID", { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    };
  }

  async function handleRefund(id: string) {
    if (!confirm("Apakah Anda yakin ingin meretur pembelian ini?")) return;

    setIsRefunding(id);
    try {
      await cancelPurchase(locale, id);
      router.refresh();
    } catch (err) {
      alert("Gagal meretur pembelian");
    } finally {
      setIsRefunding(null);
    }
  }

  function applyFilters() {
    const params = new URLSearchParams();
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);
    if (status !== "Semua Status") params.set("status", status);
    router.push(`?${params.toString()}`);
  }

  function resetFilters() {
    setStartDate("");
    setEndDate("");
    setStatus("Semua Status");
    setSearch("");
    router.push(`/${locale}/pembelian/riwayat`);
  }

  const filteredItems = purchases.items.filter(item => 
    item.purchaseNumber.toLowerCase().includes(search.toLowerCase()) ||
    item.supplier.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#fcfcfc] p-5 rounded-2xl border border-neutral-100 shadow-sm flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-neutral-400 uppercase tracking-tight">Total Pembelian (Bulan Ini)</p>
            <h3 className="text-xl font-bold text-primary-900">Rp {formatRupiah(purchases.stats?.currentMonthTotal || 0)}</h3>
            {purchases.stats && (
              <p className={`text-[10px] font-medium flex items-center gap-1 ${purchases.stats.percentageChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                <span className={purchases.stats.percentageChange < 0 ? 'rotate-135' : 'rotate-45'}>↑</span> 
                {purchases.stats.percentageChange >= 0 ? '+' : ''}{purchases.stats.percentageChange}% dari bulan lalu
              </p>
            )}
          </div>
          <div className="p-2.5 bg-primary-50 rounded-xl">
            <ShoppingCart className="text-primary-600" width={18} height={18} />
          </div>
        </div>

        <div className="bg-[#fcfcfc] p-5 rounded-2xl border border-neutral-100 shadow-sm flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-neutral-400 uppercase tracking-tight">PO Aktif Berhasil</p>
            <h3 className="text-xl font-bold text-primary-900">{purchases.stats?.activeCount || 0} Transaksi</h3>
            <p className="text-[10px] text-neutral-400 font-medium">Semua transaksi sukses</p>
          </div>
          <div className="p-2.5 bg-green-50 rounded-xl">
            <CheckCircle2 className="text-green-600" width={18} height={18} />
          </div>
        </div>

        <div className="bg-[#fcfcfc] p-5 rounded-2xl border border-neutral-100 shadow-sm flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-neutral-400 uppercase tracking-tight">Transaksi Ada Retur</p>
            <h3 className="text-xl font-bold text-primary-900">{purchases.stats?.returnedPOCount || 0} PO</h3>
            <p className="text-[10px] text-neutral-400 font-medium flex items-center gap-1">
              <RefreshCcw width={10} height={10} /> Rp {formatRupiah(purchases.stats?.totalReturnedNominal || 0)} kembali
            </p>
          </div>
          <div className="p-2.5 bg-orange-50 rounded-xl">
            <AlertCircle className="text-orange-600" width={18} height={18} />
          </div>
        </div>

        <div className="bg-[#fcfcfc] p-5 rounded-2xl border border-neutral-100 shadow-sm flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-neutral-400 uppercase tracking-tight">Pesanan Dibatalkan</p>
            <h3 className="text-xl font-bold text-primary-900">{purchases.stats?.cancelledCount || 0} Transaksi</h3>
            <p className="text-[10px] text-neutral-400 font-medium tracking-tight">Total transaksi dibatalkan</p>
          </div>
          <div className="p-2.5 bg-red-50 rounded-xl">
            <XCircle className="text-red-600" width={18} height={18} />
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[300px] relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" width={18} height={18} />
          <input
            type="text"
            placeholder="Cari No. PO, Supplier..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-[#fcfcfc] border border-neutral-200 rounded-xl text-sm focus:ring-4 focus:ring-primary-50 focus:border-primary-200 outline-none transition"
          />
        </div>

        <div className="flex items-center gap-2 bg-[#fcfcfc] border border-neutral-200 rounded-xl px-3 py-1.5">
          <Filter className="text-neutral-400" width={16} height={16} />
          <select 
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="bg-transparent text-sm font-medium outline-none text-neutral-700"
          >
            <option value="Semua Status">Semua Status</option>
            <option value="Aktif">Aktif</option>
            <option value="Dibatalkan">Dibatalkan</option>
          </select>
        </div>

        <div className="flex items-center gap-2 bg-[#fcfcfc] border border-neutral-200 rounded-xl px-4 py-2">
          <Calendar className="text-neutral-400" width={16} height={16} />
          <div className="flex items-center gap-2 text-sm font-medium">
            <input 
              type="date" 
              value={startDate} 
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-transparent outline-none"
            />
            <span className="text-neutral-300">-</span>
            <input 
              type="date" 
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-transparent outline-none"
            />
          </div>
        </div>

        <button 
          onClick={applyFilters}
          className="p-3 bg-primary-900 text-white rounded-xl hover:bg-primary-800 transition shadow-sm"
        >
          <Search width={18} height={18} />
        </button>

        <button 
          onClick={resetFilters}
          className="p-3 bg-[#fcfcfc] border border-neutral-200 text-neutral-400 rounded-xl hover:bg-neutral-50 transition"
        >
          <RefreshCcw width={18} height={18} />
        </button>
      </div>

      {/* Table */}
      <div className="bg-[#fcfcfc] border border-neutral-100 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-neutral-50/50 text-neutral-400 text-[11px] font-bold uppercase tracking-wider border-b border-neutral-100">
                <th className="px-4 py-4 text-center w-12">#</th>
                <th className="px-6 py-4 text-left">No. PO</th>
                <th className="px-6 py-4 text-left">Supplier</th>
                <th className="px-6 py-4 text-left">Tanggal</th>
                <th className="px-6 py-4 text-right">Total</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-50">
              {filteredItems.map((purchase, index) => {
                const { date, time } = formatDate(purchase.createdAt);

                // Hitung total retur jika ada
                const totalReturnedAmount = (purchase.items || []).reduce((sum: number, item: any) => {
                  const itemReturns = item.returnItems || [];
                  const returnedNom = itemReturns.reduce((rSum: number, r: any) => {
                    const nom = r.nominalValue > 0 ? r.nominalValue : (r.qty * item.purchasePrice);
                    return rSum + nom;
                  }, 0);
                  return sum + returnedNom;
                }, 0);

                const hasPartialReturn = purchase.status === "completed" && totalReturnedAmount > 0;
                const netTotal = Math.max(0, purchase.total - totalReturnedAmount);

                return (
                  <tr key={purchase.id} className="hover:bg-neutral-50/30 transition group">
                    <td className="px-4 py-5 text-center text-neutral-400 font-medium text-xs align-top">
                      {(purchases.page - 1) * 15 + index + 1}
                    </td>
                    <td className="px-6 py-5 text-primary-900 font-medium align-top">
                      {purchase.purchaseNumber}
                    </td>
                    <td className="px-6 py-5 align-top">
                      <div className="font-bold text-primary-900">{purchase.supplier.name}</div>
                      <div className="text-[10px] text-neutral-400 font-bold uppercase tracking-tighter">{purchase.supplier.type}</div>
                    </td>
                    <td className="px-6 py-5 text-neutral-500 font-medium align-top leading-relaxed">
                      {date}, <br/> {time}
                    </td>
                    <td className="px-6 py-5 text-right font-bold text-primary-900 align-top">
                      <div className="text-[10px] text-neutral-400 font-normal">Rp</div>
                      {formatRupiah(purchase.total)}
                      {hasPartialReturn && (
                        <div className="text-[10px] text-orange-600 font-medium tracking-tight mt-0.5">
                          - Rp {formatRupiah(totalReturnedAmount)}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-5 text-center align-top">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold ${
                          purchase.status === "cancelled"
                            ? "bg-red-50 text-red-600"
                            : hasPartialReturn
                            ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                            : "bg-green-50 text-green-600"
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          purchase.status === "cancelled"
                            ? "bg-red-600"
                            : hasPartialReturn
                            ? "bg-amber-500"
                            : "bg-green-600"
                        }`} />
                        {purchase.status === "cancelled"
                          ? "Dibatalkan"
                          : hasPartialReturn
                          ? "Ada Retur"
                          : "Aktif"}
                      </span>
                    </td>
                    <td className="px-6 py-5 align-top">
                      <div className="flex items-center justify-center gap-2">
                        <Link
                          href={`/${locale}/pembelian/riwayat/${purchase.id}`}
                          className="p-2 text-neutral-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition"
                        >
                          <Eye width={18} height={18} />
                        </Link>
                        {purchase.status === "completed" && (
                          <button
                            onClick={() => handleRefund(purchase.id)}
                            disabled={isRefunding === purchase.id}
                            className="p-2 text-neutral-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition disabled:opacity-50"
                          >
                            <RotateCcw width={18} height={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer / Pagination */}
        <div className="px-6 py-5 border-t border-neutral-100 flex items-center justify-between">
          <p className="text-xs font-bold text-neutral-500">
            Menampilkan <span className="text-primary-900">{((purchases.page - 1) * purchases.perPage) + 1} - {Math.min(purchases.page * purchases.perPage, purchases.total)}</span> dari <span className="text-primary-900">{purchases.total}</span> transaksi
          </p>
          
          <div className="flex items-center gap-2">
            <Link
              href={purchases.page > 1 ? `?page=${purchases.page - 1}${startDate ? `&startDate=${startDate}` : ''}${endDate ? `&endDate=${endDate}` : ''}` : '#'}
              className={`p-2 border border-neutral-200 rounded-lg transition ${purchases.page > 1 ? 'hover:bg-neutral-50 text-neutral-600' : 'text-neutral-200 cursor-not-allowed'}`}
            >
              <ChevronLeft width={16} height={16} />
            </Link>
            
            {[...Array(purchases.totalPages)].map((_, i) => (
              <Link
                key={i + 1}
                href={`?page=${i + 1}${startDate ? `&startDate=${startDate}` : ''}${endDate ? `&endDate=${endDate}` : ''}`}
                className={`w-9 h-9 flex items-center justify-center rounded-lg text-xs font-bold transition ${
                  purchases.page === i + 1
                    ? "bg-primary-900 text-white shadow-md shadow-primary-100"
                    : "text-neutral-400 hover:bg-neutral-50"
                }`}
              >
                {i + 1}
              </Link>
            ))}

            <Link
              href={purchases.page < purchases.totalPages ? `?page=${purchases.page + 1}${startDate ? `&startDate=${startDate}` : ''}${endDate ? `&endDate=${endDate}` : ''}` : '#'}
              className={`p-2 border border-neutral-200 rounded-lg transition ${purchases.page < purchases.totalPages ? 'hover:bg-neutral-50 text-neutral-600' : 'text-neutral-200 cursor-not-allowed'}`}
            >
              <ChevronRight width={16} height={16} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
