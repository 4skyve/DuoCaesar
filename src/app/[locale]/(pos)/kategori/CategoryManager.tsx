"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { X, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/actions/product";

type Product = {
  id: string;
  name: string;
  barcode: string | null;
  price: number;
  stock: number;
  imageUrl: string | null;
};

type Category = {
  id: string;
  name: string;
  _count: {
    products: number;
  };
  products: Product[];
};

export default function CategoryManager({
  locale,
  categories,
  isAdmin = true,
}: {
  locale: string;
  categories: Category[];
  isAdmin?: boolean;
}) {
  const t = useTranslations("kategori");
  const tc = useTranslations("common");
  const router = useRouter();

  const [newName, setNewName] = useState("");

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [editingName, setEditingName] =
    useState("");

  const [selectedCategoryId, setSelectedCategoryId] =
    useState<string | null>(null);

  const [error, setError] =
    useState<string | null>(null);

  const [isPending, startTransition] =
    useTransition();

  /* Ambil kategori yang sedang dipilih */
  const selectedCategory =
    categories.find(
      (category) =>
        category.id === selectedCategoryId
    ) ?? null;

  /* TOTAL PRODUK */
  const totalProducts = categories.reduce(
    (total, category) =>
      total + category._count.products,
    0
  );

  /* CREATE CATEGORY */

  function handleCreate(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    const name = newName.trim();

    if (!name) return;

    setError(null);

    startTransition(async () => {
      try {
        await createCategory(
          locale,
          name
        );

        setNewName("");
      } catch {
        setError(
          t("addFailed")
        );
      }
    });
  }

  /* EDIT CATEGORY */

  function openEdit(category: Category) {
    setEditingId(category.id);
    setEditingName(category.name);
    setError(null);
  }

  function closeEdit() {
    setEditingId(null);
    setEditingName("");
  }

  function handleUpdate() {
    if (!editingId) return;

    const name = editingName.trim();

    if (!name) return;

    setError(null);

    startTransition(async () => {
      try {
        await updateCategory(
          locale,
          editingId,
          name
        );

        closeEdit();
      } catch {
        setError(
          t("updateFailed")
        );
      }
    });
  }

  /* DELETE CATEGORY */

  function handleDelete(id: string) {
    setError(null);

    startTransition(async () => {
      try {
        await deleteCategory(
          locale,
          id
        );

        if (selectedCategoryId === id) {
          setSelectedCategoryId(null);
        }
      } catch {
        setError(t("cannotDelete"));
      }
    });
  }

  /* PRODUCT PANEL */

  function toggleProducts(
    category: Category
  ) {
    if (
      selectedCategoryId ===
      category.id
    ) {
      setSelectedCategoryId(null);
    } else {
      setSelectedCategoryId(
        category.id
      );
    }
  }

  /* RUPIAH */

  function formatRupiah(
    value: number
  ) {
    return new Intl.NumberFormat(
      "id-ID",
      {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
      }
    ).format(value);
  }

  return (
    <>
      {/* MAIN CONTENT*/}

      <div
        className={`space-y-6 transition-all max-w-5xl ${selectedCategory
            ? "pr-[380px]"
            : ""
          }`}
      >
        {/* HEADER */}

        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl border border-neutral-200 bg-white shadow-sm flex items-center justify-center">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="text-[#263f60]"
            >
              <path
                d="M3 7.5A1.5 1.5 0 0 1 4.5 6h6l2 2h7A1.5 1.5 0 0 1 21 9.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5v-11Z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div>
            <h1 className="text-2xl font-bold text-[#182235]">
              {t("title")}
            </h1>

            <p className="text-sm text-neutral-500">
              {t("subtitle")}
            </p>
          </div>
        </div>

        {/* STATISTICS */}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* TOTAL KATEGORI */}

          <div className="border border-neutral-200 rounded-xl bg-white px-6 py-6 flex items-center justify-between shadow-sm">
            <div>
              <p className="text-sm font-semibold text-neutral-600">
                {t("totalCategories")}
              </p>

              <p className="text-3xl font-bold text-[#182235] mt-1">
                {categories.length}
              </p>
            </div>

            <div className="w-12 h-12 rounded-full bg-[#f0f3ff] flex items-center justify-center">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="text-[#263f60]"
              >
                <rect
                  x="4"
                  y="4"
                  width="6"
                  height="6"
                  rx="1"
                />
                <rect
                  x="14"
                  y="4"
                  width="6"
                  height="6"
                  rx="1"
                />
                <rect
                  x="4"
                  y="14"
                  width="6"
                  height="6"
                  rx="1"
                />
                <rect
                  x="14"
                  y="14"
                  width="6"
                  height="6"
                  rx="1"
                />
              </svg>
            </div>
          </div>

          {/* TOTAL PRODUK */}

          <div className="border border-neutral-200 rounded-xl bg-white px-6 py-6 flex items-center justify-between shadow-sm">
            <div>
              <p className="text-sm font-semibold text-neutral-600">
                {t("totalProducts")}
              </p>

              <p className="text-3xl font-bold text-[#182235] mt-1">
                {totalProducts}
              </p>
            </div>

            <div className="w-12 h-12 rounded-full bg-[#f0f3ff] flex items-center justify-center">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="text-[#263f60]"
              >
                <path d="M4 7h16v13H4z" />
                <path d="M7 7V4h10v3" />
                <path d="M8 11h8" />
              </svg>
            </div>
          </div>
        </div>

        {/* TAMBAH KATEGORI — admin only*/}

        {isAdmin ? (
          <div className="border border-neutral-200 rounded-xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#182235]">
              {t("addCategoryTitle")}
            </h2>

            <p className="text-sm text-neutral-500 mt-1 mb-5">
              {t("addCategoryDesc")}
            </p>

            <form
              onSubmit={handleCreate}
              className="flex gap-3"
            >
              <input
                type="text"
                value={newName}
                onChange={(e) =>
                  setNewName(e.target.value)
                }
                placeholder={t(
                  "newCategoryPlaceholder"
                )}
                disabled={isPending}
                className="flex-1 border border-neutral-300 rounded-lg px-4 py-3 text-sm text-neutral-700 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#263f60]/20"
              />

              <button
                type="submit"
                disabled={
                  isPending ||
                  !newName.trim()
                }
                className="bg-[#364256] hover:bg-[#293548] text-white text-sm font-bold px-8 rounded-lg disabled:opacity-50 transition flex items-center gap-2"
              >
                <span className="text-lg">+</span> {tc("add")}
              </button>
            </form>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-amber-600 shrink-0"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v4M12 16h.01" />
            </svg>
            <p className="text-sm text-amber-700">
              <span className="font-medium">{t("readOnlyMode")}</span> — {t("readOnlyCategories")}
            </p>
          </div>
        )}

        {/*ERROR*/}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3">
            <p className="text-sm text-red-600">
              {error}
            </p>
          </div>
        )}

        {/* DAFTAR KATEGORI*/}

        <div className="border border-neutral-200 rounded-xl bg-white overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-neutral-100 bg-neutral-50/50">
            <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-600">
              {t("categoryList")}
            </h2>
          </div>

          {categories.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm text-neutral-400">
                {tc("empty")}
              </p>
            </div>
          ) : (
            categories.map(
              (category, index) => {
                const isSelected =
                  selectedCategoryId ===
                  category.id;

                return (
                  <div
                    key={category.id}
                    className={`px-6 py-4 border-b last:border-b-0 flex items-center justify-between ${isSelected
                        ? "bg-[#fafbff]"
                        : "bg-white"
                      }`}
                  >
                    {/* CATEGORY INFO */}

                    <div className="flex items-center gap-4 min-w-0">
                      <span className="shrink-0 w-6 text-center text-xs font-semibold text-neutral-400">
                        {index + 1}
                      </span>
                      <div className="w-10 h-10 rounded-lg bg-[#e9edff] flex items-center justify-center shrink-0">
                        {category.name.toLowerCase().includes("minum") ? (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-[#4c5668]">
                            <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
                            <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z" />
                            <line x1="6" y1="2" x2="6" y2="4" />
                            <line x1="10" y1="2" x2="10" y2="4" />
                            <line x1="14" y1="2" x2="14" y2="4" />
                          </svg>
                        ) : (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-[#4c5668]">
                            <path d="M2 16h20M2 20h20M7 16v-4.5a2.5 2.5 0 0 1 5 0V16M12 16v-4.5a2.5 2.5 0 0 1 5 0V16" />
                            <path d="M3 16c0-4.5 3-7 9-7s9 2.5 9 7" />
                          </svg>
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#182235]">
                          {category.name}
                        </div>

                        <div className="inline-flex mt-1 px-2 py-0.5 rounded-full bg-[#eef1ff] text-[11px] font-medium text-[#4b5870]">
                          {
                            category
                              ._count
                              .products
                          }{" "}
                          {t(
                            "productsCount"
                          )}
                        </div>
                      </div>
                    </div>

                    {/* ACTION */}

                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          toggleProducts(
                            category
                          )
                        }
                        className={`rounded-lg px-4 py-2 text-xs font-semibold transition border ${isSelected
                            ? "bg-white text-[#364256] border-neutral-300"
                            : "bg-white text-[#364256] border-neutral-200 hover:border-neutral-300"
                          }`}
                      >
                        {isSelected
                          ? t("closeProducts")
                          : t("viewProducts")}
                      </button>

                      {/* EDIT — admin only */}
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() =>
                            openEdit(
                              category
                            )
                          }
                          disabled={
                            isPending
                          }
                          className="p-2 text-neutral-400 hover:text-[#263f60] transition"
                          title="Edit kategori"
                        >
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M12 20h9" />
                            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
                          </svg>
                        </button>
                      )}

                      {/* DELETE — admin only */}
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() =>
                            handleDelete(
                              category.id
                            )
                          }
                          disabled={
                            isPending
                          }
                          className="p-2 text-neutral-400 hover:text-red-500 transition"
                          title="Hapus kategori"
                        >
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M3 6h18" />
                            <path d="M8 6V4h8v2" />
                            <path d="M19 6l-1 15H6L5 6" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                );
              }
            )
          )}
        </div>
      </div>

      {/* PANEL PRODUK*/}

      {selectedCategory && (
        <div className="fixed top-[72px] right-0 bottom-0 w-[420px] bg-white border-l border-neutral-200 shadow-xl z-40">
          <div className="h-full flex flex-col">

            {/* HEADER PANEL */}

            <div className="px-6 py-6 border-b border-neutral-100">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-[#182235]">
                    {t("productsInCategory", { name: selectedCategory.name })}
                  </h2>

                  <p className="text-sm text-neutral-500 mt-1">
                    {selectedCategory._count.products}{" "}
                    {t("productsCount")}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setSelectedCategoryId(
                      null
                    )
                  }
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* PRODUCT LIST */}

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {selectedCategory.products
                .length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-sm text-neutral-400">
                    {t("noProductsInCategory")}
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {selectedCategory.products.map(
                    (product) => (
                      <div
                        key={product.id}
                        className="flex gap-4 items-center"
                      >
                        {/* IMAGE */}

                        <div className="w-14 h-14 rounded-xl border border-neutral-100 bg-neutral-50 overflow-hidden shrink-0">
                          {product.imageUrl ? (
                            <img
                              src={
                                product.imageUrl
                              }
                              alt={
                                product.name
                              }
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <svg
                                width="24"
                                height="24"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                className="text-neutral-300"
                              >
                                <rect
                                  x="3"
                                  y="3"
                                  width="18"
                                  height="18"
                                  rx="2"
                                />
                                <circle
                                  cx="8.5"
                                  cy="8.5"
                                  r="1.5"
                                />
                                <path d="m21 15-5-5L5 21" />
                              </svg>
                            </div>
                          )}
                        </div>

                        {/* PRODUCT INFO */}

                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-[#182235] truncate">
                            {
                              product.name
                            }
                          </p>

                          {/* <p className="text-xs text-neutral-500 mt-0.5">
                            SKU:{" "}
                            {product.barcode ??
                              "-"}
                          </p> */}

                          <p className="text-sm font-bold text-[#1F416B] mt-1">
                            {formatRupiah(
                              product.price
                            )}
                          </p>
                        </div>

                        {/* STOCK */}

                        <div className="px-3 py-1.5 rounded-lg bg-[#f0f3ff] text-xs font-bold text-[#4b5870]">
                          {product.stock}{" "}
                          pcs
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>

            {/* ADD PRODUCT — admin only */}

            {isAdmin && (
              <div className="p-6 border-t border-neutral-100 bg-neutral-50/50">
                <button
                  type="button"
                  onClick={() => router.push(`/${locale}/produk/baru?categoryId=${selectedCategory.id}`)}
                  className="w-full flex items-center justify-center gap-2 border border-dashed border-neutral-300 py-3 rounded-xl text-sm font-semibold text-neutral-600 hover:bg-white hover:border-neutral-400 transition"
                >
                  <Plus className="w-4 h-4" /> {t("addProductTo", { name: selectedCategory.name })}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* EDIT MODAL */}

      {editingId && (
        <div className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center px-4">
          <div className="w-full max-w-[450px] bg-white rounded-lg shadow-xl">

            {/* MODAL HEADER */}

            <div className="px-6 py-5 border-b border-neutral-300 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-[#182235]">
                {t("editCategoryTitle")}
              </h2>

              <button
                type="button"
                onClick={closeEdit}
                className="p-1 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* MODAL BODY */}

            <div className="px-6 py-7">
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                {t("categoryNameLabel")}
              </label>

              <input
                type="text"
                value={editingName}
                onChange={(e) =>
                  setEditingName(
                    e.target.value
                  )
                }
                autoFocus
                disabled={isPending}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleUpdate();
                  }

                  if (e.key === "Escape") {
                    closeEdit();
                  }
                }}
                className="w-full border border-neutral-300 rounded-lg px-4 py-2.5 text-sm text-neutral-700 focus:outline-none focus:ring-2 focus:ring-[#263f60]/20"
              />
            </div>

            {/* MODAL FOOTER */}

            <div className="px-6 py-4 border-t border-neutral-300 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeEdit}
                disabled={isPending}
                className="border border-neutral-300 rounded-lg px-5 py-2.5 text-sm font-medium text-neutral-600 hover:bg-neutral-50 disabled:opacity-50"
              >
                {tc("cancel")}
              </button>

              <button
                type="button"
                onClick={handleUpdate}
                disabled={
                  isPending ||
                  !editingName.trim()
                }
                className="bg-[#364256] hover:bg-[#293548] text-white rounded-lg px-5 py-2.5 text-sm font-medium disabled:opacity-50"
              >
                {isPending
                  ? t("saving")
                  : t("saveChanges")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}