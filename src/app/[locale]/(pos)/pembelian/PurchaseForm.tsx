"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Search, Plus, Check, AlertCircle, Package, DollarSign, FileText } from "lucide-react";
import SupplierSelector from "./components/SupplierSelector";
import ProductQuickAdd from "./components/ProductQuickAdd";
import PurchaseItemRow, { type PurchaseItem } from "./components/PurchaseItemRow";
import PurchasePriceModal from "./components/PurchasePriceModal";
import { createPurchase } from "@/actions/purchase";
import type { Supplier, Category, Product } from "@prisma/client";

interface PurchaseFormProps {
  locale: string;
  suppliers: Supplier[];
  categories: Category[];
  products: Product[];
}

export default function PurchaseForm({ locale, suppliers, categories, products }: PurchaseFormProps) {
  const t = useTranslations("pembelian");
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [items, setItems] = useState<PurchaseItem[]>([]);
  const [discountGrand, setDiscountGrand] = useState(0);
  const [discountTypeGrand, setDiscountTypeGrand] = useState<"nominal" | "percentage">("nominal");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [showProductSearch, setShowProductSearch] = useState(false);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [pendingProduct, setPendingProduct] = useState<Product | null>(null);

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !items.some((item) => item.productId === p.id)
  );

  function addProduct(product: Product, purchasePrice: number) {
    setItems([
      ...items,
      {
        productId: product.id,
        productName: product.name,
        qty: 1,
        purchasePrice,
        discountType: "none",
        discountValue: 0,
      },
    ]);
    setSearchQuery("");
    setShowProductSearch(false);
    setPendingProduct(null);
  }

  function updateItem(index: number, updated: PurchaseItem) {
    const newItems = [...items];
    newItems[index] = updated;
    setItems(newItems);
  }

  function removeItem(index: number) {
    setItems(items.filter((_, i) => i !== index));
  }

  // Calculate totals
  let subtotal = 0;
  items.forEach((item) => {
    let itemDiscount = 0;
    if (item.discountType === "percentage") {
      itemDiscount = (item.qty * item.purchasePrice) * (item.discountValue / 100);
    } else if (item.discountType === "nominal") {
      itemDiscount = item.discountValue;
    }
    subtotal += (item.qty * item.purchasePrice) - itemDiscount;
  });

  const grandDiscountAmount = discountTypeGrand === "percentage"
    ? Math.round(subtotal * (discountGrand / 100))
    : discountGrand;
  const total = Math.max(0, subtotal - grandDiscountAmount);

  function formatRupiah(amount: number) {
    return new Intl.NumberFormat("id-ID").format(amount);
  }

  async function handleSubmit() {
    setError(null);
    setSuccess(false);

    if (!selectedSupplier) {
      setError("Pilih supplier terlebih dahulu");
      return;
    }

    if (items.length === 0) {
      setError("Tambahkan minimal 1 produk");
      return;
    }

    // Validate all items have purchase price
    const invalidItems = items.filter((item) => item.purchasePrice <= 0);
    if (invalidItems.length > 0) {
      setError("Semua produk harus memiliki harga beli");
      return;
    }

    if (total <= 0) {
      setError("Total pembelian harus lebih dari 0");
      return;
    }

    startTransition(async () => {
      try {
        await createPurchase(locale, {
          supplierId: selectedSupplier.id,
          items: items.map((item) => ({
            productId: item.productId,
            qty: item.qty,
            purchasePrice: item.purchasePrice,
            discountType: item.discountType,
            discountValue: item.discountValue,
            expiredDate: item.expiredDate,
          })),
          discountGrand: grandDiscountAmount,
          note,
        });

        setSuccess(true);
        
        // Reset form
        setTimeout(() => {
          setItems([]);
          setDiscountGrand(0);
          setNote("");
          setSelectedSupplier(null);
          setSuccess(false);
          router.refresh();
        }, 2000);
      } catch (err: any) {
        setError(err.message || "Gagal menyimpan transaksi pembelian");
      }
    });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Column: Supplier & Products */}
      <div className="lg:col-span-2 space-y-6">
        {/* Supplier Card */}
        <div className="bg-[#fcfcfc] shadow-sm rounded-xl p-6 border border-neutral-200">
          <div className="flex items-center gap-2 mb-4">
            <Package className="text-primary-600" width={20} height={20} />
            <h2 className="font-semibold text-primary-800 text-lg">Informasi Supplier</h2>
          </div>
          <SupplierSelector
            suppliers={suppliers}
            selected={selectedSupplier}
            onSelect={setSelectedSupplier}
          />
        </div>

        {/* Product Search & Items Section */}
        <div className="bg-[#fcfcfc] shadow-sm rounded-xl p-6 border border-neutral-200">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <DollarSign className="text-primary-600" width={20} height={20} />
              <h2 className="font-semibold text-primary-800 text-lg">Daftar Produk</h2>
            </div>
            <button
              type="button"
              onClick={() => setShowQuickAdd(true)}
              className="px-4 py-2 bg-primary-50 text-primary-700 rounded-lg hover:bg-primary-100 transition flex items-center gap-2 text-sm font-semibold border border-primary-100"
            >
              <Plus width={18} height={18} />
              Produk Baru
            </button>
          </div>

          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" width={18} height={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowProductSearch(true);
              }}
              onFocus={() => setShowProductSearch(true)}
              onBlur={() => setTimeout(() => setShowProductSearch(false), 200)}
              placeholder={t("searchProduct")}
              className="w-full pl-10 pr-4 py-3 bg-white border border-neutral-200 rounded-xl text-sm outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-50 transition"
            />

            {/* Search Results Dropdown */}
            {showProductSearch && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-neutral-200 rounded-xl shadow-xl z-50 max-h-80 overflow-y-auto overflow-hidden">
                {filteredProducts.length === 0 ? (
                  <div className="p-4 text-sm text-neutral-500 text-center">Produk tidak ditemukan</div>
                ) : (
                  filteredProducts.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setPendingProduct(product);
                        setShowProductSearch(false);
                      }}
                      className="w-full text-left px-4 py-3 border-b border-neutral-50 hover:bg-primary-50 transition last:border-b-0"
                    >
                      <div className="font-medium text-primary-800">{product.name}</div>
                      <div className="text-xs text-neutral-500 mt-0.5">
                        Stok: {product.stock} {product.unit} • Harga Jual: Rp {formatRupiah(product.price)}
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Items Table */}
          {items.length > 0 ? (
            <div className="bg-white border border-neutral-100 rounded-xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-[#fcfcfc] border-b border-neutral-100">
                    <tr className="text-left">
                      <th className="px-5 py-4 font-bold text-neutral-600 uppercase tracking-wider text-[10px]">Produk</th>
                      <th className="px-5 py-4 font-bold text-neutral-600 uppercase tracking-wider text-[10px]">Qty</th>
                      <th className="px-5 py-4 font-bold text-neutral-600 uppercase tracking-wider text-[10px]">Harga Beli</th>
                      <th className="px-5 py-4 font-bold text-neutral-600 uppercase tracking-wider text-[10px]">Diskon</th>
                      <th className="px-5 py-4 font-bold text-neutral-600 uppercase tracking-wider text-[10px]">Nilai</th>
                      <th className="px-5 py-4 font-bold text-neutral-600 uppercase tracking-wider text-[10px]">Expired</th>
                      <th className="px-5 py-4 font-bold text-neutral-600 uppercase tracking-wider text-[10px] text-right">Subtotal</th>
                      <th className="px-5 py-4 w-10"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, index) => (
                      <PurchaseItemRow
                        key={item.productId}
                        item={item}
                        onUpdate={(updated) => updateItem(index, updated)}
                        onRemove={() => removeItem(index)}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="text-center py-20 bg-[#fcfcfc] border-2 border-dashed border-neutral-200 rounded-2xl">
              <Package className="mx-auto text-neutral-300 mb-4" width={56} height={56} />
              <p className="text-neutral-500 font-medium">Belum ada produk ditambahkan</p>
              <p className="text-neutral-400 text-sm mt-1">Cari produk di kolom atas atau buat produk baru</p>
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Summary & Actions */}
      <div className="lg:col-span-1 space-y-6">
        {/* Summary Card */}
        <div className="bg-[#fcfcfc] shadow-sm rounded-xl p-6 border border-neutral-200 sticky top-6">
          <div className="flex items-center gap-2 mb-5">
            <FileText className="text-primary-600" width={20} height={20} />
            <h2 className="font-semibold text-primary-800">Ringkasan</h2>
          </div>

          <div className="space-y-4">
            {/* Status Badges */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-neutral-500">Supplier</span>
                {selectedSupplier ? (
                  <span className="px-2 py-1 bg-green-100 text-green-700 rounded font-medium">✓ Dipilih</span>
                ) : (
                  <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded font-medium">Belum</span>
                )}
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-neutral-500">Produk</span>
                {items.length > 0 ? (
                  <span className="px-2 py-1 bg-green-100 text-green-700 rounded font-medium">{items.length} item</span>
                ) : (
                  <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded font-medium">Belum</span>
                )}
              </div>
            </div>

            <div className="border-t border-neutral-200 pt-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-neutral-600">Subtotal</span>
                <span className="font-semibold text-primary-800">Rp {formatRupiah(subtotal)}</span>
              </div>

              <div>
                <label className="text-xs text-neutral-600 block mb-2">Diskon Grand Total</label>
                <div className="flex gap-2">
                  <div className="flex rounded-lg border border-neutral-300 overflow-hidden text-xs font-medium shrink-0">
                    <button
                      type="button"
                      onClick={() => { setDiscountTypeGrand("nominal"); setDiscountGrand(0); }}
                      className={`px-2 py-2 transition-colors ${discountTypeGrand === "nominal" ? "bg-primary-600 text-white" : "bg-white text-neutral-600 hover:bg-neutral-50"}`}
                    >Rp</button>
                    <button
                      type="button"
                      onClick={() => { setDiscountTypeGrand("percentage"); setDiscountGrand(0); }}
                      className={`px-2 py-2 transition-colors ${discountTypeGrand === "percentage" ? "bg-primary-600 text-white" : "bg-white text-neutral-600 hover:bg-neutral-50"}`}
                    >%</button>
                  </div>
                  <input
                    type="number"
                    min={0}
                    max={discountTypeGrand === "percentage" ? 100 : subtotal}
                    value={discountGrand || ""}
                    onChange={(e) => setDiscountGrand(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                    placeholder="0"
                  />
                </div>
                {discountTypeGrand === "percentage" && discountGrand > 0 && (
                  <p className="text-xs text-neutral-500 mt-1">= Rp {formatRupiah(grandDiscountAmount)}</p>
                )}
              </div>

              <div className="border-t border-neutral-200 pt-3 flex justify-between">
                <span className="font-bold text-primary-800 text-lg">Total</span>
                <span className="font-bold text-primary-700 text-lg">Rp {formatRupiah(total)}</span>
              </div>
            </div>

            <div>
              <label className="text-xs text-neutral-600 block mb-2">Catatan (Opsional)</label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Catatan tambahan..."
                rows={3}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 resize-none"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 text-sm text-red-700 bg-red-50 rounded-lg px-3 py-3 border border-red-200">
                <AlertCircle className="shrink-0 mt-0.5" width={16} height={16} />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 rounded-lg px-3 py-3 border border-green-200">
                <Check className="shrink-0" width={18} height={18} />
                <span>Pembelian berhasil disimpan!</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleSubmit}
              disabled={isPending || items.length === 0 || !selectedSupplier}
              className="w-full bg-primary-700 text-white text-sm font-semibold px-5 py-3.5 rounded-lg hover:bg-primary-800 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-sm"
            >
              {isPending
                ? "Menyimpan..."
                : !selectedSupplier
                ? "Pilih Supplier Terlebih Dahulu"
                : items.length === 0
                ? "Tambahkan Produk Terlebih Dahulu"
                : "Simpan Transaksi Pembelian"}
            </button>
          </div>
        </div>
      </div>

      {/* Product Quick Add Modal */}
      {showQuickAdd && (
        <ProductQuickAdd
          categories={categories}
          onProductCreated={(product) => {
            setPendingProduct(product as any);
            setShowQuickAdd(false);
          }}
          onClose={() => setShowQuickAdd(false)}
        />
      )}

      {/* Purchase Price Modal */}
      {pendingProduct && (
        <PurchasePriceModal
          product={pendingProduct}
          onConfirm={(purchasePrice) => addProduct(pendingProduct, purchasePrice)}
          onCancel={() => setPendingProduct(null)}
        />
      )}
    </div>
  );
}
