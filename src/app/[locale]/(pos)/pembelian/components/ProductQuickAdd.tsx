"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import type { Category, ProductUnit } from "@prisma/client";

interface ProductQuickAddProps {
  categories: Category[];
  onProductCreated: (product: { id: string; name: string; price: number; unit: string }) => void;
  onClose: () => void;
}

const UNITS: { value: ProductUnit; label: string }[] = [
  { value: "pack", label: "Pack" },
  { value: "box", label: "Box" },
  { value: "renceng", label: "Renceng" },
  { value: "pcs", label: "Pcs" },
];

export default function ProductQuickAdd({ categories, onProductCreated, onClose }: ProductQuickAddProps) {
  const t = useTranslations("produk");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    categoryId: categories[0]?.id || "",
    unit: "pack" as ProductUnit,
    price: 0,
  });

  async function handleSubmit() {
    setError(null);

    if (!formData.name.trim()) {
      setError("Nama produk wajib diisi");
      return;
    }
    if (!formData.categoryId) {
      setError("Kategori wajib dipilih");
      return;
    }
    if (formData.price <= 0) {
      setError("Harga jual harus lebih dari 0");
      return;
    }

    startTransition(async () => {
      try {
        const res = await fetch("/api/product/quick-add", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });

        if (!res.ok) throw new Error("Failed");

        const product = await res.json();
        onProductCreated(product);
        onClose();
      } catch (err) {
        setError("Gagal menambah produk");
      }
    });
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-md w-full mx-4 p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-primary-800">Tambah Produk Baru</h3>
          <button type="button" onClick={onClose} className="p-1 hover:bg-neutral-100 rounded">
            <X width={18} height={18} />
          </button>
        </div>

        {error && <div className="mb-3 text-sm text-red-600 bg-red-50 p-2 rounded">{error}</div>}

        <div className="space-y-3">
          <div>
            <label className="text-xs text-neutral-500 block mb-1">{t("name")}</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Nama produk..."
              className="w-full px-3 py-2 border border-neutral-200 rounded-lg text-sm outline-none focus:border-primary-500"
            />
          </div>

          <div>
            <label className="text-xs text-neutral-500 block mb-1">{t("category")}</label>
            <select
              value={formData.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
              className="w-full px-3 py-2 border border-neutral-200 rounded-lg text-sm outline-none focus:border-primary-500"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-neutral-500 block mb-1">{t("unit")}</label>
            <select
              value={formData.unit}
              onChange={(e) => setFormData({ ...formData, unit: e.target.value as ProductUnit })}
              className="w-full px-3 py-2 border border-neutral-200 rounded-lg text-sm outline-none focus:border-primary-500"
            >
              {UNITS.map((unit) => (
                <option key={unit.value} value={unit.value}>
                  {unit.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-neutral-500 block mb-1">{t("price")} (Harga Jual)</label>
            <input
              type="number"
              value={formData.price || ""}
              onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) || 0 })}
              placeholder="0"
              className="w-full px-3 py-2 border border-neutral-200 rounded-lg text-sm outline-none focus:border-primary-500"
            />
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-3 py-2 text-sm border border-neutral-200 rounded-lg text-neutral-700 hover:bg-neutral-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isPending}
            className="flex-1 px-3 py-2 text-sm bg-primary-700 text-white rounded-lg hover:bg-primary-800 disabled:opacity-50"
          >
            {isPending ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </div>
    </div>
  );
}
