"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import {
  activateSupplier,
  createSupplier,
  deactivateSupplier,
  updateSupplier,
} from "@/actions/supplier";

type SupplierRow = {
  id: string;
  name: string;
  type: "PT" | "CV" | "TOKO";
  phone: string | null;
  address: string | null;
  isActive: boolean;
};

type FormMode = "create" | "edit" | null;

export default function SupplierManager({
  suppliers,
  isAdmin,
  searchQuery,
  typeFilter,
}: {
  suppliers: SupplierRow[];
  isAdmin: boolean;
  searchQuery?: string;
  typeFilter?: string;
}) {
  const router = useRouter();
  const t = useTranslations("common");
  const [isPending, startTransition] = useTransition();

  const [formMode, setFormMode] = useState<FormMode>(null);
  const [editSupplier, setEditSupplier] = useState<SupplierRow | null>(null);

  const [name, setName] = useState("");
  const [type, setType] = useState<SupplierRow["type"]>("TOKO");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const [error, setError] = useState<string | null>(null);

  // sort/pagination (search via navbar ?q=)
  const [sortKey, setSortKey] = useState<"name" | "type" | "isActive">("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const perPage = 10;
  const query = searchQuery ?? "";
  const activeType = typeFilter ?? "";

  const filtered = suppliers.filter((s) => {
    const matchQuery =
      !query ||
      s.name.toLowerCase().includes(query.toLowerCase()) ||
      (s.phone || "").toLowerCase().includes(query.toLowerCase()) ||
      (s.address || "").toLowerCase().includes(query.toLowerCase());
    const matchType = !activeType || s.type === activeType;
    return matchQuery && matchType;
  });
  const sorted = [...filtered].sort((a, b) => {
    const av = a[sortKey];
    const bv = b[sortKey];
    if (av === bv) return 0;
    const cmp = String(av).localeCompare(String(bv));
    return sortDir === "asc" ? cmp : -cmp;
  });
  const totalPages = Math.max(1, Math.ceil(sorted.length / perPage));
  const currentPage = Math.min(page, totalPages);
  const paged = sorted.slice((currentPage - 1) * perPage, currentPage * perPage);

  function toggleSort(key: typeof sortKey) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  }

  function setFilter(value: string) {
    const params = new URLSearchParams();
    if (searchQuery) params.set("q", searchQuery);
    if (value) params.set("type", value);
    const qs = params.toString();
    const basePath = window.location.pathname;
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  const typeOptions = [
    { value: "", label: "Semua" },
    { value: "TOKO", label: "Toko" },
    { value: "PT", label: "PT" },
    { value: "CV", label: "CV" },
  ];

  const totalSuppliers = suppliers.length;
  const totalActive = suppliers.filter((s) => s.isActive).length;

  function openCreate() {
    setFormMode("create");
    setEditSupplier(null);
    setName("");
    setType("TOKO");
    setPhone("");
    setAddress("");
    setError(null);
  }

  function openEdit(supplier: SupplierRow) {
    setFormMode("edit");
    setEditSupplier(supplier);
    setName(supplier.name);
    setType(supplier.type);
    setPhone(supplier.phone ?? "");
    setAddress(supplier.address ?? "");
    setError(null);
  }

  function closeForm() {
    if (isPending) return;

    setFormMode(null);
    setEditSupplier(null);
    setName("");
    setType("TOKO");
    setPhone("");
    setAddress("");
    setError(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Supplier name is required");
      return;
    }

    startTransition(async () => {
      try {
        const payload = {
          name: name.trim(),
          type,
          phone: phone.trim() || undefined,
          address: address.trim() || undefined,
        };

        if (formMode === "create") {
          await createSupplier(payload);
        }

        if (formMode === "edit" && editSupplier) {
          await updateSupplier(editSupplier.id, payload);
        }

        closeForm();
        router.refresh();
      } catch (err) {
        console.error(err);
        setError("Failed to save supplier");
      }
    });
  }

  function handleToggle(id: string, current: boolean) {
    startTransition(async () => {
      try {
        if (current) await deactivateSupplier(id);
        else await activateSupplier(id);
        router.refresh();
      } catch (err) {
        console.error(err);
        alert("Failed to update supplier status");
      }
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="flex gap-3 flex-wrap">
          <div className="flex items-center gap-3 bg-white border border-neutral-200 border-l-4 border-l-primary-700 rounded-lg px-4 py-3 min-w-[150px]">
            <div>
              <p className="text-lg font-bold text-primary-800 leading-none">{totalSuppliers}</p>
              <p className="text-[11px] text-neutral-400 mt-1">Total Supplier</p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-white border border-neutral-200 border-l-4 border-l-green-500 rounded-lg px-4 py-3 min-w-[150px]">
            <div>
              <p className="text-lg font-bold text-primary-800 leading-none">{totalActive}</p>
              <p className="text-[11px] text-neutral-400 mt-1">Active</p>
            </div>
          </div>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 bg-primary-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-primary-800 transition shadow-sm shrink-0"
          >
            Add Supplier
          </button>
        )}
      </div>

      {formMode && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary-900/15 backdrop-blur-[1px] px-4">
          <div className="w-full max-w-[520px] bg-white border border-neutral-200 rounded-xl shadow-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-neutral-100">
              <h3 className="text-sm font-semibold text-primary-800">
                {formMode === "create" ? "Add Supplier" : "Edit Supplier"}
              </h3>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                {formMode === "create" ? "Create a new supplier record." : "Update supplier details."}
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="px-5 py-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1.5">Name</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoFocus
                    required
                    className="w-full h-10 border border-neutral-300 rounded-lg px-3 text-sm text-neutral-700 placeholder:text-neutral-400 outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-700/10"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1.5">Type</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["PT", "CV", "TOKO"] as const).map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setType(value)}
                        className={`h-10 rounded-lg border text-sm font-medium transition ${
                          type === value
                            ? "bg-primary-700 border-primary-700 text-white"
                            : "border-neutral-300 text-neutral-600 hover:bg-neutral-50"
                        }`}
                      >
                        {value}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1.5">Phone</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full h-10 border border-neutral-300 rounded-lg px-3 text-sm text-neutral-700 placeholder:text-neutral-400 outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-700/10"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-600 mb-1.5">Address</label>
                  <input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full h-10 border border-neutral-300 rounded-lg px-3 text-sm text-neutral-700 placeholder:text-neutral-400 outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-700/10"
                  />
                </div>

                {error && <p className="text-xs text-red-600">{error}</p>}
              </div>

              <div className="border-t border-neutral-200 bg-primary-50/60 px-5 py-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={isPending}
                  className="h-9 px-4 border border-neutral-300 bg-white text-neutral-600 text-sm font-medium rounded-lg hover:bg-neutral-50 disabled:opacity-50"
                >
                  {t("cancel")}
                </button>

                <button
                  type="submit"
                  disabled={isPending}
                  className="h-9 px-4 bg-primary-700 text-white text-sm font-medium rounded-lg hover:bg-primary-800 disabled:opacity-50"
                >
                  {isPending ? t("saving") : t("save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1">
          {typeOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setFilter(opt.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-full border transition ${
                activeType === opt.value
                  ? "bg-primary-700 border-primary-700 text-white"
                  : "bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto w-full bg-white border border-neutral-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-primary-50 border-b border-neutral-200">
            <tr>
              <th className="px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-wide text-neutral-500 w-10">No</th>
              <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-neutral-500 cursor-pointer" onClick={() => toggleSort("name")}>Supplier {sortKey === "name" ? (sortDir === "asc" ? "↑" : "↓") : ""}</th>
              <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-neutral-500 cursor-pointer" onClick={() => toggleSort("type")}>Type {sortKey === "type" ? (sortDir === "asc" ? "↑" : "↓") : ""}</th>
              <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-neutral-500 cursor-pointer" onClick={() => toggleSort("isActive")}>Status {sortKey === "isActive" ? (sortDir === "asc" ? "↑" : "↓") : ""}</th>
              {isAdmin && <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-neutral-500">Actions</th>}
            </tr>
          </thead>

          <tbody>
            {paged.map((s, index) => (
              <tr key={s.id} className="border-b border-neutral-100 last:border-b-0 hover:bg-neutral-50/50 transition">
                <td className="px-4 py-3 text-center text-xs font-medium text-neutral-400">{(currentPage - 1) * perPage + index + 1}</td>

                <td className="px-4 py-3">
                  <p className="text-sm font-medium text-primary-800">{s.name}</p>
                  {s.phone && <p className="text-[11px] text-neutral-400">{s.phone}</p>}
                </td>

                <td className="px-4 py-3">
                  <span className="inline-block text-[11px] font-medium px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-600">{s.type}</span>
                </td>

                <td className="px-4 py-3">
                  <button
                    type="button"
                    disabled={!isAdmin || isPending}
                    onClick={() => handleToggle(s.id, s.isActive)}
                    className={`text-[11px] font-medium px-2.5 py-1 rounded-full ${
                      s.isActive ? "bg-green-50 text-green-600" : "bg-neutral-100 text-neutral-400"
                    } ${isAdmin ? "cursor-pointer hover:opacity-80" : "cursor-default"}`}
                  >
                    {s.isActive ? "Active" : "Inactive"}
                  </button>
                </td>

                {isAdmin && (
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openEdit(s)}
                      disabled={isPending}
                      className="text-[11px] font-medium px-2.5 py-1 rounded-lg text-neutral-600 hover:text-primary-700 hover:bg-primary-50 disabled:opacity-40"
                    >
                      Edit
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex items-center justify-between px-4 py-3 border-t border-neutral-100 text-xs text-neutral-500">
          <span>{sorted.length} items</span>
          <div className="flex gap-2">
            <button disabled={currentPage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="px-3 py-1 border rounded disabled:opacity-40">Prev</button>
            <span>{currentPage}/{totalPages}</span>
            <button disabled={currentPage >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="px-3 py-1 border rounded disabled:opacity-40">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
