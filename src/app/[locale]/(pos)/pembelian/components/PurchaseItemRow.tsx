"use client";

import { Trash2 } from "lucide-react";
import type { DiscountType } from "@prisma/client";

export interface PurchaseItem {
  productId: string;
  productName: string;
  qty: number;
  purchasePrice: number;
  discountType: DiscountType;
  discountValue: number;
  expiredDate?: string;
}

interface PurchaseItemRowProps {
  item: PurchaseItem;
  onUpdate: (item: PurchaseItem) => void;
  onRemove: () => void;
}

export default function PurchaseItemRow({ item, onUpdate, onRemove }: PurchaseItemRowProps) {
  // Calculate item subtotal
  let itemDiscount = 0;
  if (item.discountType === "percentage") {
    itemDiscount = (item.qty * item.purchasePrice) * (item.discountValue / 100);
  } else if (item.discountType === "nominal") {
    itemDiscount = item.discountValue;
  }
  const subtotal = Math.max(0, (item.qty * item.purchasePrice) - itemDiscount);

  function formatRupiah(amount: number) {
    return new Intl.NumberFormat("id-ID").format(amount);
  }

  return (
    <tr className="border-b border-neutral-100 hover:bg-neutral-50/50 transition">
      <td className="px-4 py-3">
        <div className="font-medium text-primary-800">{item.productName}</div>
      </td>
      
      {/* Qty */}
      <td className="px-4 py-3">
        <input
          type="number"
          min={1}
          value={item.qty}
          onChange={(e) => onUpdate({ ...item, qty: parseInt(e.target.value) || 1 })}
          className="w-20 px-3 py-2 border border-neutral-300 rounded-lg text-sm text-center outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition"
        />
      </td>

      {/* Purchase Price */}
      <td className="px-4 py-3">
        <input
          type="number"
          min={0}
          value={item.purchasePrice || ""}
          onChange={(e) => onUpdate({ ...item, purchasePrice: parseInt(e.target.value) || 0 })}
          className="w-32 px-3 py-2 border border-neutral-300 rounded-lg text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition"
          placeholder="0"
        />
      </td>

      {/* Discount Type */}
      <td className="px-4 py-3">
        <div className="inline-flex rounded-lg border border-neutral-300 overflow-hidden">
          <button
            type="button"
            onClick={() => onUpdate({ ...item, discountType: "none", discountValue: 0 })}
            className={`px-3 py-1.5 text-xs font-medium transition ${
              item.discountType === "none" 
                ? "bg-neutral-600 text-white" 
                : "bg-white text-neutral-600 hover:bg-neutral-50"
            }`}
          >
            —
          </button>
          <button
            type="button"
            onClick={() => onUpdate({ ...item, discountType: "percentage" })}
            className={`px-3 py-1.5 text-xs font-medium border-l border-neutral-300 transition ${
              item.discountType === "percentage" 
                ? "bg-primary-600 text-white" 
                : "bg-white text-neutral-600 hover:bg-neutral-50"
            }`}
          >
            %
          </button>
          <button
            type="button"
            onClick={() => onUpdate({ ...item, discountType: "nominal" })}
            className={`px-3 py-1.5 text-xs font-medium border-l border-neutral-300 transition ${
              item.discountType === "nominal" 
                ? "bg-primary-600 text-white" 
                : "bg-white text-neutral-600 hover:bg-neutral-50"
            }`}
          >
            Rp
          </button>
        </div>
      </td>

      {/* Discount Value */}
      <td className="px-4 py-3">
        <input
          type="number"
          min={0}
          value={item.discountValue || ""}
          onChange={(e) => onUpdate({ ...item, discountValue: parseInt(e.target.value) || 0 })}
          disabled={item.discountType === "none"}
          className="w-28 px-3 py-2 border border-neutral-300 rounded-lg text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 disabled:bg-neutral-100 disabled:text-neutral-400 disabled:cursor-not-allowed transition"
          placeholder="0"
        />
      </td>

      {/* Expired Date */}
      <td className="px-4 py-3">
        <input
          type="date"
          value={item.expiredDate || ""}
          onChange={(e) => onUpdate({ ...item, expiredDate: e.target.value || undefined })}
          className="w-32 px-3 py-2 border border-neutral-300 rounded-lg text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition"
        />
      </td>

      {/* Subtotal */}
      <td className="px-4 py-3 text-right">
        <div className="font-semibold text-primary-700">Rp {formatRupiah(subtotal)}</div>
      </td>

      {/* Action */}
      <td className="px-4 py-3">
        <button
          type="button"
          onClick={onRemove}
          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
          title="Hapus"
        >
          <Trash2 width={16} height={16} />
        </button>
      </td>
    </tr>
  );
}
