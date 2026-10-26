"use client";

import { useState } from "react";
import { X, DollarSign, AlertCircle } from "lucide-react";
import type { Product } from "@prisma/client";

interface PurchasePriceModalProps {
  product: Product;
  onConfirm: (purchasePrice: number) => void;
  onCancel: () => void;
}

export default function PurchasePriceModal({ product, onConfirm, onCancel }: PurchasePriceModalProps) {
  const [purchasePrice, setPurchasePrice] = useState(0);
  const [error, setError] = useState<string | null>(null);

  function handleConfirm() {
    setError(null);

    if (purchasePrice <= 0) {
      setError("Harga beli harus lebih dari 0");
      return;
    }

    onConfirm(purchasePrice);
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-sm w-full p-6 shadow-xl text-left">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary-100 rounded-lg">
              <DollarSign className="text-primary-600" width={20} height={20} />
            </div>
            <h3 className="text-lg font-bold text-primary-800">Input Harga Beli</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 hover:bg-neutral-100 rounded-lg transition"
          >
            <X width={20} height={20} />
          </button>
        </div>

        <div className="bg-neutral-50 rounded-lg p-4 mb-5">
          <div className="text-sm text-neutral-600 mb-1">Produk</div>
          <div className="font-semibold text-primary-800 text-lg">{product.name}</div>
          <div className="text-xs text-neutral-500 mt-2">
            Harga Jual: Rp {product.price.toLocaleString("id-ID")} • Unit: {product.unit}
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 text-sm text-red-700 bg-red-50 rounded-lg px-3 py-3 mb-4 border border-red-200">
            <AlertCircle className="shrink-0 mt-0.5" width={16} height={16} />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label className="text-sm font-medium text-neutral-700 block mb-2">
            Harga Beli per {product.unit} <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-600 font-medium">Rp</span>
            <input
              type="number"
              min={1}
              value={purchasePrice || ""}
              onChange={(e) => setPurchasePrice(parseInt(e.target.value) || 0)}
              placeholder="0"
              autoFocus
              className="w-full pl-10 pr-4 py-3 border border-neutral-300 rounded-lg text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition text-primary-800"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 text-sm font-medium border border-neutral-300 rounded-lg text-neutral-700 hover:bg-neutral-50 transition"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 px-4 py-2.5 text-sm font-semibold bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition shadow-sm"
          >
            Tambah ke List
          </button>
        </div>
      </div>
    </div>
  );
}
