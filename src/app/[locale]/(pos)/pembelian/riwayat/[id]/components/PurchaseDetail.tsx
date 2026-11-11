"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Building2, User, Calendar, FileText, CheckCircle, XCircle, RotateCcw, AlertCircle, ArrowLeft } from "lucide-react";
import { cancelPurchase, returnPurchaseItems } from "@/actions/purchase";
import type { Purchase } from "@prisma/client";

interface PurchaseDetailProps {
  purchase: any;
  locale: string;
}

export default function PurchaseDetail({ purchase, locale }: PurchaseDetailProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [showReturConfirm, setShowReturConfirm] = useState(false);
  const [showPartialRetur, setShowPartialRetur] = useState(false);
  const [partialReturns, setPartialReturns] = useState<{ purchaseItemId: string; qty: number; reason: string }[]>([]);
  const [error, setError] = useState<string | null>(null);

  function formatRupiah(amount: number) {
    return new Intl.NumberFormat("id-ID").format(amount);
  }

  function formatDate(date: Date) {
    return new Date(date).toLocaleString("id-ID", {
      dateStyle: "full",
      timeStyle: "short",
    });
  }

  async function handleRetur() {
    setError(null);
    startTransition(async () => {
      try {
        await cancelPurchase(locale, purchase.id);
        router.refresh();
        setShowReturConfirm(false);
      } catch (err: any) {
        setError(err.message || "Gagal membatalkan pembelian");
      }
    });
  }

  async function handlePartialRetur() {
    setError(null);
    const validReturns = partialReturns.filter((r) => r.qty > 0);
    if (validReturns.length === 0) {
      setError("Pilih minimal 1 barang dengan qty > 0 untuk diretur");
      return;
    }

    startTransition(async () => {
      try {
        await returnPurchaseItems(locale, purchase.id, validReturns);
        router.refresh();
        setShowPartialRetur(false);
        setPartialReturns([]);
      } catch (err: any) {
        setError(err.message || "Gagal memproses retur parsial");
      }
    });
  }

  const totalItems = purchase.items.reduce((sum: number, item: any) => sum + item.qty, 0);

  // Total nominal yang telah diretur
  const totalReturnedAmount = purchase.items.reduce((sum: number, item: any) => {
    const itemReturns = item.returnItems || [];
    const itemReturnedNominal = itemReturns.reduce((rSum: number, r: any) => {
      const nom = r.nominalValue > 0 ? r.nominalValue : (r.qty * item.purchasePrice);
      return rSum + nom;
    }, 0);
    return sum + itemReturnedNominal;
  }, 0);

  // Nilai akhir transaksi setelah dipotong retur
  const finalTotalAfterReturns = purchase.status === "cancelled" 
    ? 0 
    : Math.max(0, purchase.total - totalReturnedAmount);

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      {purchase.status === "completed" && (
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setShowPartialRetur(true)}
            className="px-5 py-2.5 bg-white text-neutral-600 border border-neutral-200 rounded-xl hover:bg-neutral-50 transition flex items-center gap-2 text-sm font-semibold shadow-sm"
          >
            <RotateCcw width={16} height={16} />
            Retur Parsial
          </button>
          <button
            type="button"
            onClick={() => setShowReturConfirm(true)}
            className="px-5 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 transition flex items-center gap-2 text-sm font-semibold shadow-sm"
          >
            <RotateCcw width={16} height={16} />
            Retur Semua
          </button>
        </div>
      )}

      {/* Retur Confirmation Modal */}
      {showReturConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertCircle className="text-red-600" width={24} height={24} />
              </div>
              <div>
                <h3 className="font-bold text-neutral-800">Konfirmasi Retur Total</h3>
                <p className="text-sm text-neutral-600">Seluruh pembelian akan dibatalkan</p>
              </div>
            </div>
            <p className="text-sm text-neutral-600 mb-6">
              Stok semua produk dari pembelian <strong>{purchase.purchaseNumber}</strong> akan dikurangi penuh dan status berubah menjadi dibatalkan.
            </p>
            {error && <div className="mb-4 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>}
            <div className="flex gap-3 justify-end">
              <button type="button" onClick={() => { setShowReturConfirm(false); setError(null); }} disabled={isPending} className="px-4 py-2 border border-neutral-300 text-neutral-700 rounded-lg hover:bg-neutral-50 transition text-sm font-medium disabled:opacity-50">Batal</button>
              <button type="button" onClick={handleRetur} disabled={isPending} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm font-medium disabled:opacity-50">{isPending ? "Memproses..." : "Ya, Retur Semua"}</button>
            </div>
          </div>
        </div>
      )}

      {/* Retur Parsial Modal */}
      {showPartialRetur && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full shadow-xl max-h-[90vh] flex flex-col">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-neutral-100 rounded-lg"><RotateCcw className="text-neutral-700" width={24} height={24} /></div>
              <div>
                <h3 className="font-bold text-neutral-800">Retur Sebagian Produk</h3>
                <p className="text-sm text-neutral-600">Tentukan jumlah dan alasan retur per produk</p>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto space-y-4 my-2 pr-1">
              {purchase.items.map((item: any) => {
                const totalReturned = item.returnItems.reduce((sum: number, r: any) => sum + r.qty, 0);
                const available = item.qty - totalReturned;
                if (available <= 0) return null;
                const currentRet = partialReturns.find((r) => r.purchaseItemId === item.id) || { purchaseItemId: item.id, qty: 0, reason: "" };
                return (
                  <div key={item.id} className="p-3 border border-neutral-200 rounded-lg space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-medium text-neutral-800">{item.product.name}</div>
                        <div className="text-xs text-neutral-500">Maksimal retur: {available} {item.product.unit}</div>
                      </div>
                      <div className="w-24">
                        <label className="text-xs text-neutral-500 block mb-1">Qty Retur</label>
                        <input type="number" min={0} max={available} value={currentRet.qty || ""} onChange={(e) => { const val = Math.min(available, Math.max(0, parseInt(e.target.value) || 0)); setPartialReturns((prev) => { const filtered = prev.filter((r) => r.purchaseItemId !== item.id); return [...filtered, { ...currentRet, qty: val }]; }); }} className="w-full px-2 py-1.5 border border-neutral-300 rounded text-sm text-center focus:border-primary-500 outline-none" placeholder="0" />
                      </div>
                    </div>
                    {currentRet.qty > 0 && <div><input type="text" placeholder="Alasan retur..." value={currentRet.reason} onChange={(e) => { setPartialReturns((prev) => { const filtered = prev.filter((r) => r.purchaseItemId !== item.id); return [...filtered, { ...currentRet, reason: e.target.value }]; }); }} className="w-full px-3 py-1.5 border border-neutral-300 rounded text-xs focus:border-primary-500 outline-none" /></div>}
                  </div>
                );
              })}
            </div>
            {error && <div className="mb-4 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>}
            <div className="flex gap-3 justify-end pt-3 border-t border-neutral-200">
              <button type="button" onClick={() => { setShowPartialRetur(false); setError(null); }} disabled={isPending} className="px-4 py-2 border border-neutral-300 text-neutral-700 rounded-lg hover:bg-neutral-50 transition text-sm font-medium disabled:opacity-50">Batal</button>
              <button type="button" onClick={handlePartialRetur} disabled={isPending} className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition text-sm font-medium disabled:opacity-50">{isPending ? "Memproses..." : "Simpan Retur"}</button>
            </div>
          </div>
        </div>
      )}

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#fcfcfc] rounded-2xl p-6 border border-neutral-100 shadow-sm">
          <div className="flex items-center gap-3 mb-4"><div className="p-2 bg-primary-50 rounded-xl"><Building2 className="text-primary-600" width={18} height={18} /></div><h3 className="font-bold text-primary-900">Informasi Supplier</h3></div>
          <div className="space-y-1"><div className="font-bold text-lg text-primary-900">{purchase.supplier.name}</div><div className="text-sm font-medium text-neutral-400 uppercase tracking-widest">{purchase.supplier.type}</div>{purchase.supplier.phone && <div className="text-sm text-neutral-600 mt-2">{purchase.supplier.phone}</div>}</div>
        </div>
        <div className="bg-[#fcfcfc] rounded-2xl p-6 border border-neutral-100 shadow-sm">
          <div className="flex items-center gap-3 mb-4"><div className="p-2 bg-primary-50 rounded-xl"><User className="text-primary-600" width={18} height={18} /></div><h3 className="font-bold text-primary-900">Dibuat Oleh</h3></div>
          <div className="space-y-1"><div className="font-bold text-lg text-primary-900">{purchase.user.name}</div><div className="flex items-center gap-2 text-sm text-neutral-600"><Calendar width={14} height={14} />{formatDate(purchase.createdAt)}</div></div>
        </div>
        <div className="bg-[#fcfcfc] rounded-2xl p-6 border border-neutral-100 shadow-sm">
          <div className="flex items-center gap-3 mb-4"><div className="p-2 bg-primary-50 rounded-xl"><FileText className="text-primary-600" width={18} height={18} /></div><h3 className="font-bold text-primary-900">Status Transaksi</h3></div>
          <div className="flex items-center gap-2">{purchase.status === "completed" ? <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 rounded-full font-bold text-xs uppercase tracking-widest"><CheckCircle className="text-green-600" width={14} height={14} />Aktif</div> : <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-50 text-red-700 rounded-full font-bold text-xs uppercase tracking-widest"><XCircle className="text-red-600" width={14} height={14} />Dibatalkan</div>}</div>
          {purchase.note && <div className="mt-4 text-sm text-neutral-600 bg-white p-4 rounded-xl border border-neutral-100 italic">"{purchase.note}"</div>}
        </div>
      </div>

      {/* Items Table */}
      <div className="bg-[#fcfcfc] rounded-2xl border border-neutral-100 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-neutral-100 flex items-center justify-between"><h3 className="font-bold text-primary-900">Daftar Produk</h3><span className="text-xs font-bold text-neutral-400 bg-neutral-100 px-3 py-1 rounded-full">{totalItems} item total</span></div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 text-neutral-400 text-[11px] font-bold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 text-left">Produk</th>
                <th className="px-6 py-4 text-center">Qty</th>
                <th className="px-6 py-4 text-center">Sudah Retur</th>
                <th className="px-6 py-4 text-right">Harga Beli</th>
                <th className="px-6 py-4 text-center">Diskon</th>
                <th className="px-6 py-4 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {purchase.items.map((item: any) => {
                const totalReturned = item.returnItems.reduce((sum: number, r: any) => sum + r.qty, 0);
                return (
                  <tr key={item.id}>
                    <td className="px-6 py-5 font-bold text-primary-900">{item.product.name}<div className="text-[10px] text-neutral-400 font-bold uppercase tracking-tighter mt-0.5">{item.product.unit}</div></td>
                    <td className="px-6 py-5 text-center font-bold text-neutral-700">{item.qty}</td>
                    <td className="px-6 py-5 text-center">{totalReturned > 0 ? <div className="flex flex-col items-center gap-1"><span className="text-red-600 font-bold text-xs">{totalReturned} terretur</span>{item.returnItems.map((ret: any) => <span key={ret.id} className="text-[10px] text-neutral-400">- {ret.qty}</span>)}</div> : <span className="text-neutral-300 font-medium">—</span>}</td>
                    <td className="px-6 py-5 text-right font-medium text-neutral-700">Rp {formatRupiah(item.purchasePrice)}</td>
                    <td className="px-6 py-5 text-center">{item.discountType === "none" ? <span className="text-neutral-300 font-medium">—</span> : <span className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-[10px] font-bold uppercase tracking-widest">{item.discountValue}{item.discountType === 'percentage' ? '%' : ' Rp'}</span>}</td>
                    <td className="px-6 py-5 text-right font-bold text-primary-900">Rp {formatRupiah(item.subtotal)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-5 bg-white border-t border-neutral-100">
          <div className="flex justify-end">
            <div className="w-80 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500 font-medium">Subtotal Asli</span>
                <span className="font-bold text-primary-900">Rp {formatRupiah(purchase.subtotal)}</span>
              </div>
              {purchase.discountGrand > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-500 font-medium">Diskon Grand</span>
                  <span className="font-bold text-red-600">- Rp {formatRupiah(purchase.discountGrand)}</span>
                </div>
              )}
              {totalReturnedAmount > 0 && (
                <div className="flex justify-between text-sm text-orange-600">
                  <span className="font-medium">Total Barang Diretur (Kembali)</span>
                  <span className="font-bold">- Rp {formatRupiah(totalReturnedAmount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-3 border-t border-neutral-100">
                <span className="font-bold text-primary-900 text-base">Total Akhir Pembelian</span>
                <span className="font-extrabold text-primary-900 text-lg">
                  Rp {formatRupiah(finalTotalAfterReturns)}
                </span>
              </div>
              {purchase.status === "cancelled" && (
                <div className="text-right text-xs text-red-500 font-medium">
                  * Transaksi dibatalkan penuh (Dana 100% dikembalikan)
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Riwayat & Catatan Retur Barang */}
      <div className="bg-[#fcfcfc] rounded-2xl border border-neutral-100 shadow-sm overflow-hidden p-6 space-y-4">
        <div className="flex items-center gap-3 pb-4 border-b border-neutral-100">
          <div className="p-2 bg-orange-50 rounded-xl">
            <RotateCcw className="text-orange-600" width={18} height={18} />
          </div>
          <div>
            <h3 className="font-bold text-primary-900">Riwayat & Catatan Retur Barang</h3>
            <p className="text-xs text-neutral-400">Audit trail pengembalian barang dan nominal pengurangan</p>
          </div>
        </div>

        {purchase.items.some((item: any) => item.returnItems && item.returnItems.length > 0) ? (
          <div className="space-y-3">
            {purchase.items.flatMap((item: any) => 
              (item.returnItems || []).map((ret: any) => ({
                ...ret,
                productName: item.product.name,
                unit: item.product.unit,
                purchasePrice: item.purchasePrice,
              }))
            ).sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((ret: any) => {
              const displayNominal = ret.nominalValue > 0 ? ret.nominalValue : (ret.qty * ret.purchasePrice);
              return (
                <div key={ret.id} className="bg-white p-4 rounded-xl border border-neutral-100 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="font-bold text-primary-900 text-sm">
                      Retur {ret.qty} {ret.unit} {ret.productName}
                    </div>
                    <div className="text-xs text-neutral-400 flex items-center gap-2">
                      <span>{new Date(ret.createdAt).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</span>
                      <span>•</span>
                      <span className="italic">Alasan: {ret.reason || "Tidak ada alasan"}</span>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <span className="px-3 py-1 bg-red-50 text-red-600 rounded-full text-xs font-bold">
                      - Rp {formatRupiah(displayNominal)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-6 text-sm text-neutral-400 italic">
            Belum ada retur untuk transaksi ini
          </div>
        )}
      </div>
    </div>
  );
}