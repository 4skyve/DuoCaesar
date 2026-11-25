"use client";

import { useState } from "react";
import { updateWebsiteSetting } from "@/actions/cms";
import { Globe, Save, ExternalLink, Languages } from "lucide-react";
import PageHeader from "@/components/pos/PageHeader";

export function PengaturanWebsiteClient({ locale, initialSettings }: { locale: string; initialSettings: any }) {
  const [selectedLanguage, setSelectedLanguage] = useState<"id" | "en">("id");
  const [settings, setSettings] = useState(initialSettings);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const [form, setForm] = useState({
    storeName: settings?.storeName ?? "",
    storePhone: selectedLanguage === "id" ? (settings?.storePhone ?? "") : (settings?.storePhoneEn ?? ""),
    storeEmail: selectedLanguage === "id" ? (settings?.storeEmail ?? "") : (settings?.storeEmailEn ?? ""),
    storeAddress: selectedLanguage === "id" ? (settings?.storeAddress ?? "") : (settings?.storeAddressEn ?? ""),
    slogan: selectedLanguage === "id" ? (settings?.catalogDescription ?? "") : (settings?.sloganEn ?? ""),
    footerDescription: selectedLanguage === "id" ? (settings?.footerDescription ?? "") : (settings?.footerDescriptionEn ?? ""),
    rights: selectedLanguage === "id" ? (settings?.rights ?? "") : (settings?.rightsEn ?? ""),
  });

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleSave = async () => {
    setIsSaving(true);
    setSaveMessage(null);
    try {
      const data = {
        storeName: form.storeName,
        storePhone: form.storePhone,
        storeEmail: form.storeEmail,
        storeAddress: form.storeAddress,
        slogan: form.slogan,
        footerDescription: form.footerDescription,
        rights: form.rights,
      };
      await updateWebsiteSetting(locale, selectedLanguage, data);
      setSaveMessage("Pengaturan berhasil disimpan!");
    } catch (e) {
      setSaveMessage("Gagal menyimpan pengaturan.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-4 md:p-6 min-w-0">
      <div className="max-w-6xl mx-auto flex flex-col gap-6 min-w-0">
        <PageHeader
          title="Pengaturan Website"
          subtitle="Konfigurasi identitas website, kontak, dan footer yang akan ditampilkan di halaman publik Duo Caesar"
          icon={<Globe className="w-5 h-5" />}
          action={
            <div className="flex items-center gap-2">
              <button
                className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-neutral-600 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors"
                onClick={() => setSelectedLanguage(selectedLanguage === "id" ? "en" : "id")}
              >
                <Languages className="w-4 h-4" />
                {selectedLanguage === "id" ? "English" : "Indonesia"}
              </button>
              <a href={`/${locale}`} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-sm font-medium shadow-sm">
                <ExternalLink className="w-4 h-4" />
                <span>Pratinjau Website</span>
              </a>
            </div>
          }
        />

        <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
          <div className="p-6">
            {saveMessage && (
              <div className={`mb-4 px-4 py-2 rounded-lg text-sm ${saveMessage.includes("berhasil") ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}>
                {saveMessage}
              </div>
            )}

            {/* Identitas Website */}
            <div className="space-y-3">
              <h3 className="text-base font-bold text-neutral-900">Identitas Website</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">Nama Website</label>
                  <input type="text" value={form.storeName} onChange={(e) => update("storeName", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium" />
                </div>
              </div>
            </div>

            {/* Kontak */}
            <div className="border-t border-slate-200 pt-6 space-y-3">
              <div className="space-y-3">
                <h3 className="text-base font-bold text-neutral-900">Informasi Kontak</h3>
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">Nomor Telepon</label>
                  <input type="text" value={form.storePhone} onChange={(e) => update("storePhone", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium" />
                  <p className="text-[11px] text-neutral-400 mt-1">{selectedLanguage === "id" ? "ID: storePhone / EN: storePhoneEn" : "ID: storePhone / EN: storePhoneEn"}</p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">Email</label>
                  <input type="email" value={form.storeEmail} onChange={(e) => update("storeEmail", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">Alamat</label>
                  <textarea rows={2} value={form.storeAddress} onChange={(e) => update("storeAddress", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700" />
                </div>
              </div>
            </div>

            {/* Konten */}
            <div className="border-t border-slate-200 pt-6 space-y-3">
              <div className="space-y-3">
                <h3 className="text-base font-bold text-neutral-900">Konten</h3>
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">Slogan / Deskripsi Singkat</label>
                  <textarea rows={2} value={form.slogan} onChange={(e) => update("slogan", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700" />
                  <p className="text-[11px] text-neutral-400 mt-1">{selectedLanguage === "id" ? "ID: catalogDescription / EN: sloganEn" : "ID: catalogDescription / EN: sloganEn"}</p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">Deskripsi Footer</label>
                  <textarea rows={2} value={form.footerDescription} onChange={(e) => update("footerDescription", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700" />
                  <p className="text-[11px] text-neutral-400 mt-1">{selectedLanguage === "id" ? "ID: footerDescription / EN: footerDescriptionEn" : "ID: footerDescription / EN: footerDescriptionEn"}</p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">Hak Cipta</label>
                  <input type="text" value={form.rights} onChange={(e) => update("rights", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium" />
                  <p className="text-[11px] text-neutral-400 mt-1">{selectedLanguage === "id" ? "ID: rights / EN: rightsEn" : "ID: rights / EN: rightsEn"}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-6 border-t border-slate-200">
              <button className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition" disabled={isSaving}>
                Batal
              </button>
              <button className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#1e293b] hover:bg-slate-800 rounded-lg shadow transition" onClick={handleSave} disabled={isSaving}>
                <Save className="w-4 h-4" />
                {isSaving ? "Menyimpan..." : "Simpan Pengaturan"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}