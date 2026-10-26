"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Plus, X, ChevronDown, Building2 } from "lucide-react";
import { createSupplier } from "@/actions/supplier";
import type { Supplier, SupplierType } from "@prisma/client";

interface SupplierSelectorProps {
  suppliers: Supplier[];
  selected: Supplier | null;
  onSelect: (supplier: Supplier) => void;
}

const SUPPLIER_TYPES: { value: SupplierType; label: string }[] = [
  { value: "PT", label: "PT" },
  { value: "CV", label: "CV" },
  { value: "TOKO", label: "Toko" },
];

export default function SupplierSelector({ suppliers, selected, onSelect }: SupplierSelectorProps) {
  const t = useTranslations("pembelian");
  const [showModal, setShowModal] = useState(false);
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const [formData, setFormData] = useState({
    name: "",
    type: "PT" as SupplierType,
    phone: "",
    address: "",
  });

  const [error, setError] = useState<string | null>(null);

  function handleAddSupplier() {
    setError(null);
    if (!formData.name.trim()) {
      setError("Nama supplier wajib diisi");
      return;
    }

    startTransition(async () => {
      try {
        const newSupplier = await createSupplier(formData);
        onSelect(newSupplier);
        setFormData({ name: "", type: "PT", phone: "", address: "" });
        setShowModal(false);
      } catch (err) {
        setError("Gagal menambah supplier");
      }
    });
  }

  return (
    <div className="relative">
      <div className="flex items-stretch gap-3">
        <div className="flex-1">
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="w-full text-left px-4 py-3 border border-neutral-300 rounded-lg hover:border-primary-400 transition outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 bg-white"
          >
            {selected ? (
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary-100 rounded-lg">
                  <Building2 className="text-primary-600" width={18} height={18} />
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-primary-800">{selected.name}</div>
                  <div className="text-xs text-neutral-500 mt-0.5">{selected.type}</div>
                </div>
                <ChevronDown className={`text-neutral-400 transition ${open ? "rotate-180" : ""}`} width={18} height={18} />
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Pilih supplier...</span>
                <ChevronDown className={`text-neutral-400 transition ${open ? "rotate-180" : ""}`} width={18} height={18} />
              </div>
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition flex items-center gap-2 font-medium whitespace-nowrap shadow-sm"
          title="Tambah Supplier Baru"
        >
          <Plus width={18} height={18} />
          <span className="hidden sm:inline">Tambah</span>
        </button>
      </div>

      {/* Dropdown */}
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-neutral-200 rounded-xl shadow-xl z-50 overflow-hidden">
            <div className="max-h-72 overflow-y-auto">
              {suppliers.length === 0 ? (
                <div className="p-4 text-sm text-neutral-500 text-center">Belum ada supplier</div>
              ) : (
                suppliers.map((supplier) => (
                  <button
                    key={supplier.id}
                    type="button"
                    onClick={() => {
                      onSelect(supplier);
                      setOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 border-b border-neutral-100 hover:bg-primary-50 transition ${
                      selected?.id === supplier.id ? "bg-primary-50 border-l-4 border-l-primary-600" : ""
                    }`}
                  >
                    <div className="font-medium text-primary-800">{supplier.name}</div>
                    <div className="text-xs text-neutral-500 mt-0.5 flex items-center gap-3">
                      <span className="px-1.5 py-0.5 bg-neutral-100 rounded text-[10px] font-medium">{supplier.type}</span>
                      {supplier.phone && <span>{supplier.phone}</span>}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}

      {/* Modal Tambah Supplier */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-primary-800">Tambah Supplier Baru</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1.5 hover:bg-neutral-100 rounded-lg transition"
              >
                <X width={20} height={20} />
              </button>
            </div>

            {error && (
              <div className="mb-4 text-sm text-red-700 bg-red-50 p-3 rounded-lg border border-red-200">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-neutral-700 block mb-2">
                  Nama Supplier <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="PT/CV/Toko ABC..."
                  className="w-full px-3 py-2.5 border border-neutral-300 rounded-lg text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-neutral-700 block mb-2">Bentuk Usaha</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as SupplierType })}
                  className="w-full px-3 py-2.5 border border-neutral-300 rounded-lg text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                >
                  {SUPPLIER_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-neutral-700 block mb-2">Nomor Telepon</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="08xxx..."
                  className="w-full px-3 py-2.5 border border-neutral-300 rounded-lg text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-neutral-700 block mb-2">Alamat</label>
                <textarea
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Alamat lengkap supplier..."
                  rows={3}
                  className="w-full px-3 py-2.5 border border-neutral-300 rounded-lg text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 resize-none"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="flex-1 px-4 py-2.5 text-sm font-medium border border-neutral-300 rounded-lg text-neutral-700 hover:bg-neutral-50 transition"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleAddSupplier}
                disabled={isPending}
                className="flex-1 px-4 py-2.5 text-sm font-semibold bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition shadow-sm"
              >
                {isPending ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
