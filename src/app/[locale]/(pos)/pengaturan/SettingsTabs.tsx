"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { updateStoreSetting } from "@/actions/setting";
import type { StoreSetting } from "@prisma/client";
import { Store, Image as ImageIcon, Trash2, SlidersHorizontal, Check, Receipt, Layout, Info, MessageSquare, Globe, Mail } from "lucide-react";

export default function SettingsTabs({
  locale,
  setting,
}: {
  locale: string;
  setting: StoreSetting;
}) {
  const [activeTab, setActiveTab] = useState("store");
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const t = useTranslations("settings");
  const tc = useTranslations("common");

  const [form, setForm] = useState({
    storeName: setting.storeName ?? "",
    storePhone: setting.storePhone ?? "",
    storeEmail: setting.storeEmail ?? "",
    storeAddress: setting.storeAddress ?? "",
    logoUrl: setting.logoUrl ?? "",
    faviconUrl: setting.faviconUrl ?? "",
    
    // Hero
    heroTitle: setting.heroTitle ?? "",
    heroSubtitle: setting.heroSubtitle ?? "",
    heroImage: setting.heroImage ?? "",
    
    // About
    aboutTitle: setting.aboutTitle ?? "",
    aboutDescription: setting.aboutDescription ?? "",
    aboutImage: setting.aboutImage ?? "",
    
    // CTA
    ctaTitle: setting.ctaTitle ?? "",
    ctaSubtitle: setting.ctaSubtitle ?? "",
    ctaWhatsApp: setting.ctaWhatsApp ?? "",
    
    // Social
    instagramUrl: setting.instagramUrl ?? "",
    facebookUrl: setting.facebookUrl ?? "",
    tiktokUrl: setting.tiktokUrl ?? "",
    
    // Footer
    footerDescription: setting.footerDescription ?? "",

    receiptHeader: setting.receiptHeader ?? "",
    lowStockThreshold: setting.lowStockThreshold,
    nearExpiredDays: setting.nearExpiredDays,
    receiptPaperSize: setting.receiptPaperSize,
    theme: setting.theme,
    catalogDescription: setting.catalogDescription ?? "",
  });

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
  }

  function handleSubmit() {
    startTransition(async () => {
      await updateStoreSetting(locale, form);
      setSaved(true);
    });
  }

  return (
    <div className="flex gap-6">
      <aside className="w-64 space-y-1">
        {[
          { id: "store", label: "Pengaturan Toko", icon: Store },
          { id: "receipt", label: "Pengaturan Struk", icon: Receipt },
          { id: "catalog", label: "Manajemen Katalog", icon: Layout },
          { id: "social", label: "Footer & Sosmed", icon: MessageSquare },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium ${
                activeTab === tab.id ? "bg-[#EFF5FF] text-[#1F416B]" : "text-neutral-600 hover:bg-neutral-50"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
        
        <button
          onClick={handleSubmit}
          disabled={isPending}
          className="mt-6 w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
        >
          {isPending ? tc("saving") : tc("save")}
        </button>
        {saved && <p className="text-center text-green-600 text-sm mt-2 flex justify-center gap-1"><Check className="w-4 h-4" /> Tersimpan</p>}
      </aside>

      <main className="flex-1 bg-white border border-neutral-200 rounded-xl p-8 space-y-6">
        {activeTab === "store" && (
          <div className="space-y-4">
            <h3 className="font-bold border-b pb-2">Info Toko</h3>
            <input value={form.storeName} onChange={(e) => update("storeName", e.target.value)} placeholder="Nama Toko" className="w-full p-2 border rounded" />
            <input value={form.storePhone} onChange={(e) => update("storePhone", e.target.value)} placeholder="Telepon" className="w-full p-2 border rounded" />
            <textarea value={form.storeAddress} onChange={(e) => update("storeAddress", e.target.value)} placeholder="Alamat" className="w-full p-2 border rounded" />
          </div>
        )}

        {activeTab === "receipt" && (
          <div className="space-y-4">
            <h3 className="font-bold border-b pb-2">Pengaturan Struk</h3>
            <div className="grid grid-cols-2 gap-4">
              <input type="number" value={form.lowStockThreshold} onChange={(e) => update("lowStockThreshold", parseInt(e.target.value))} placeholder="Batas Stok Rendah" className="w-full p-2 border rounded" />
              <select value={form.receiptPaperSize} onChange={(e) => update("receiptPaperSize", e.target.value)} className="w-full p-2 border rounded">
                <option value="58mm">58mm</option>
                <option value="80mm">80mm</option>
              </select>
            </div>
            <textarea value={form.receiptHeader} onChange={(e) => update("receiptHeader", e.target.value)} placeholder="Pesan Struk" className="w-full p-2 border rounded" />
          </div>
        )}

        {activeTab === "catalog" && (
          <div className="space-y-4">
            <h3 className="font-bold border-b pb-2">Pengaturan Katalog</h3>
            <input value={form.heroTitle} onChange={(e) => update("heroTitle", e.target.value)} placeholder="Judul Hero" className="w-full p-2 border rounded" />
            <input value={form.heroImage} onChange={(e) => update("heroImage", e.target.value)} placeholder="Hero Image URL" className="w-full p-2 border rounded" />
            <textarea value={form.aboutDescription} onChange={(e) => update("aboutDescription", e.target.value)} placeholder="Tentang Kami" className="w-full p-2 border rounded" />
          </div>
        )}
        
        {activeTab === "social" && (
          <div className="space-y-4">
            <h3 className="font-bold border-b pb-2">Footer & Sosial Media</h3>
            <input value={form.instagramUrl} onChange={(e) => update("instagramUrl", e.target.value)} placeholder="Instagram URL" className="w-full p-2 border rounded" />
            <input value={form.facebookUrl} onChange={(e) => update("facebookUrl", e.target.value)} placeholder="Facebook URL" className="w-full p-2 border rounded" />
            <textarea value={form.footerDescription} onChange={(e) => update("footerDescription", e.target.value)} placeholder="Footer Description" className="w-full p-2 border rounded" />
          </div>
        )}
      </main>
    </div>
  );
}
