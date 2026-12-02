"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Plus, X, ChevronDown, Check } from "lucide-react";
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
  const [search, setSearch] = useState("");
  const pickerRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    name: "",
    type: "PT" as SupplierType,
    phone: "",
    address: "",
  });

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredSuppliers = suppliers.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.type.toLowerCase().includes(search.toLowerCase()) ||
      (s.phone ?? "").toLowerCase().includes(search.toLowerCase())
  );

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
        setSearch("");
      } catch (err) {
        setError("Gagal menambah supplier");
      }
    });
  }

  return (
    <div className="relative" ref={pickerRef}>
      <input
        type="text"
        placeholder="Pilih supplier..."
        value={open ? search : (selected?.name ?? "")}
        onChange={(e) => setSearch(e.target.value)}
        onFocus={() => {
          setOpen(true);
          setSearch("");
        }}
        onBlur={() => {
          setTimeout(() => setOpen(false), 150);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setOpen(false);
          }
        }}
        className="w-full px-3 py-2.5 pr-9 border border-neutral-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
      />
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />

      {open && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-neutral-300 rounded-lg shadow-xl z-50 max-h-[260px] overflow-hidden flex flex-col">
          <div className="flex-1 overflow-y-auto p-1">
            {filteredSuppliers.length === 0 ? (
              <div className="px-3 py-3 text-center text-sm text-neutral-500">
                {search ? "Supplier tidak ditemukan" : "Belum ada supplier"}
              </div>
            ) : (
              filteredSuppliers.map((supplier) => (
                <button
                  key={supplier.id}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onSelect(supplier);
                    setOpen(false);
                    setSearch("");
                  }}
                  className={`w-full flex items-center justify-between px-3 py-1.5 text-sm rounded-md transition-colors ${
                    selected?.id === supplier.id
                      ? "bg-primary-800 text-white font-medium"
                      : "text-neutral-700 hover:bg-neutral-50"
                  }`}
                >
                  <div className="flex flex-col items-start min-w-0">
                    <span className="truncate max-w-full">{supplier.name}</span>
                    <span
                      className={`text-[11px] ${
                        selected?.id === supplier.id ? "text-white/70" : "text-neutral-400"
                      }`}
                    >
                      {supplier.type}
                      {supplier.phone ? ` · ${supplier.phone}` : ""}
                    </span>
                  </div>
                  {selected?.id === supplier.id && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              ))
            )}
          </div>
          <div className="border-t border-neutral-100 p-1 bg-neutral-50/50 sticky bottom-0">
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                setShowModal(true);
                setOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 px-3 py-1.5 text-sm text-primary-700 bg-white border border-neutral-200 rounded-md hover:bg-primary-50 transition-colors font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah supplier baru
            </button>
          </div>
        </div>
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