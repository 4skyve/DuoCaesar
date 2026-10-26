"use client";

import { useState } from "react";
import { Building2, User, Calendar, FileText, CheckCircle, XCircle } from "lucide-react";
import type { Purchase } from "@prisma/client";

interface PurchaseDetailProps {
  purchase: any;
  locale: string;
}

export default function PurchaseDetail({ purchase, locale }: PurchaseDetailProps) {
  const [showReturConfirm, setShowReturConfirm] = useState(false);

  function formatRupiah(amount: number) {
    return new Intl.NumberFormat("id-ID").format(amount);
  }

  function formatDate(date: Date) {
    return new Date(date).toLocaleString("id-ID", {
      dateStyle: "full",
      timeStyle: "short",
    });
  }

  const totalItems = purchase.items.reduce((sum: number, item: any) => sum + item.qty, 0);

  return (
    <div className="space-y-6">
      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Supplier */}
        <div className="bg-white rounded-xl p-5 border border-neutral-200">
          <div className="flex items-center gap-2 mb-3">
            <Building2 className="text-primary-600" width={18} height={18} />
            <h3 className="font-semibold text-primary-800">Supplier</h3>
          </div>
          <div className="space-y-1 text-sm">
            <div className="font-medium text-neutral-800">{purchase.supplier.name}</div>
            <div className="text-neutral-500">{purchase.supplier.type}</div>
            {purchase.supplier.phone && (
              <div className="text-neutral-600">{purchase.supplier.phone}</div>
            )}
          </div>
        </div>

        {/* User & Date */}
        <div className="bg-white rounded-xl p-5 border border-neutral-200">
          <div className="flex items-center gap-2 mb-3">
            <User className="text-primary-600" width={18} height={18} />
            <h3 className="font-semibold text-primary-800">Dibuat Oleh</h3>
          </div>
          <div className="space-y-1 text-sm">
            <div className="font-medium text-neutral-800">{purchase.user.name}</div>
            <div className="flex items-center gap-2 text-neutral-500">
              <Calendar width={14} height={14} />
              {formatDate(purchase.createdAt)}
            </div>
          </div>
        </div>

        {/* Status */}
        <div className="bg-white rounded-xl p-5 border border-neutral-200">
          <div className="flex items-center gap-2 mb-3">
            <FileText className="text-primary-600" width={18} height={18} />
            <h3 className="font-semibold text-primary-800">Status</h3>
          </div>
          <div className="flex items-center gap-2">
            {purchase.status === "completed" ? (
              <>
                <CheckCircle className="text-green-600" width={20} height={20} />
                <span className="text-green-700 font-medium">Aktif</span>
              </>
            ) : (
              <>
                <XCircle className="text-red-600" width={20} height={20} />
                <span className="text-red-700 font-medium">Dibatalkan</span>
              </>
            )}
          </div>
          {purchase.note && (
            <div className="mt-3 text-sm text-neutral-600 bg-neutral-50 p-3 rounded-lg">
              {purchase.note}
            </div>
          )}
        </div>
      </div>

      {/* Items Table */}
      <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-200">
          <h3 className="font-semibold text-primary-800">Daftar Produk ({totalItems} item)</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 border-b border-neutral-200">
              <tr>
                <th className="px-5 py-3 text-left font-semibold text-neutral-700">Produk</th>
                <th className="px-5 py-3 text-center font-semibold text-neutral-700">Qty</th>
                <th className="px-5 py-3 text-right font-semibold text-neutral-700">Harga Beli</th>
                <th className="px-5 py-3 text-center font-semibold text-neutral-700">Diskon</th>
                <th className="px-5 py-3 text-right font-semibold text-neutral-700">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {purchase.items.map((item: any) => (
                <tr key={item.id} className="border-b border-neutral-100">
                  <td className="px-5 py-4">
                    <div className="font-medium text-primary-800">{item.product.name}</div>
                    <div className="text-xs text-neutral-500">{item.product.unit}</div>
                  </td>
                  <td className="px-5 py-4 text-center">{item.qty}</td>
                  <td className="px-5 py-4 text-right">Rp {formatRupiah(item.purchasePrice)}</td>
                  <td className="px-5 py-4 text-center">
                    {item.discountType === "none" ? (
                      <span className="text-neutral-400">—</span>
                    ) : item.discountType === "percentage" ? (
                      <span className="px-2 py-1 bg-primary-100 text-primary-700 rounded text-xs font-medium">
                        {item.discountValue}%
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-primary-100 text-primary-700 rounded text-xs font-medium">
                        Rp {formatRupiah(item.discountValue)}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-right font-semibold text-primary-700">
                    Rp {formatRupiah(item.subtotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary */}
        <div className="px-5 py-4 bg-neutral-50 border-t border-neutral-200">
          <div className="flex justify-end">
            <div className="w-72 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-neutral-600">Subtotal</span>
                <span className="font-medium text-primary-800">Rp {formatRupiah(purchase.subtotal)}</span>
              </div>
              {purchase.discountGrand > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-600">Diskon</span>
                  <span className="font-medium text-red-600">- Rp {formatRupiah(purchase.discountGrand)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-neutral-300">
                <span className="font-bold text-primary-800">Total</span>
                <span className="font-bold text-primary-700 text-lg">
                  Rp {formatRupiah(purchase.total)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
