"use client";

import { useState, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  Globe,
  Save,
  Image as ImageIcon,
  Mail,
  Phone,
  Camera,
  Share2,
  Search,
  ChevronUp,
  GripVertical,
  Eye,
  Trash2,
  PlusCircle,
  Loader2,
} from "lucide-react";

interface NavItem {
  id: string;
  label_id: string;
  label_en: string;
  href: string;
  order: number;
  isActive: boolean;
}

export default function PengaturanWebsiteClient({ locale, initialTab }: { locale: string; initialTab: string }) {
  const t = useTranslations("cms.settings");
  const [tab, setTab] = useState(initialTab);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Settings state
  const [settings, setSettings] = useState({
    storeName: "",
    sloganEn: "",
    defaultLanguage: "id",
    logoUrl: "",
    faviconUrl: "",
    showCatalogSearch: true,
    showCatalogLanguage: true,
    storePhone: "",
    storeEmail: "",
    instagramUrl: "",
    facebookUrl: "",
    footerDescription: "",
    footerDescriptionEn: "",
    rights: "",
    rightsEn: "",
    footerSubtitle: "",
    footerMiniDescription: "",
    footerProduct1Label: "",
    footerProduct1Url: "",
    footerProduct2Label: "",
    footerProduct2Url: "",
    footerProduct3Label: "",
    footerProduct3Url: "",
    footerProduct4Label: "",
    footerProduct4Url: "",
    contactAddress: "",
    contactPhone: "",
    contactEmail: "",
    contactWhatsApp: "",
  });

  // Navigation items state
  const [navItems, setNavItems] = useState<NavItem[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [resSettings, resNav] = await Promise.all([
        fetch("/api/cms/settings"),
        fetch("/api/cms/navigation"),
      ]);

      if (resSettings.ok) {
        const data = await resSettings.json();
        setSettings(data);
      }

      if (resNav.ok) {
        const data = await resNav.json();
        setNavItems(data);
      }
    } catch (err) {
      console.error("Failed to load settings:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    try {
      setSaving(true);
      setMessage(null);
      const payload = { ...settings };
      if (typeof payload.logoUrl === "string" && payload.logoUrl.length > 1_000_000) {
        setMessage({ text: t("fileTooBig"), type: "error" });
        setSaving(false);
        return;
      }
      const res = await fetch("/api/cms/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setMessage({ text: t("saveSuccess"), type: "success" });
      } else {
        setMessage({ text: t("saveError"), type: "error" });
      }
    } catch (err) {
      console.error(err);
      setMessage({ text: t("systemError"), type: "error" });
    } finally {
      setSaving(false);
      setTimeout(() => setMessage(null), 4000);
    }
  };

  const handleAddNav = async () => {
    try {
      const res = await fetch("/api/cms/navigation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label_id: "Menu Baru",
          label_en: "New Menu",
          href: "/",
          order: navItems.length + 1,
          isActive: true,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setNavItems([...navItems, data.item]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateNav = async (item: NavItem) => {
    try {
      await fetch("/api/cms/navigation", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteNav = async (id: string) => {
    try {
      const res = await fetch(`/api/cms/navigation?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setNavItems(navItems.filter((i) => i.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const tabs = [
    { key: "identitas", title: t("tabIdentity"), icon: Globe },
    { key: "navigasi", title: t("tabNavigation"), icon: ChevronUp },
    { key: "footer", title: t("tabFooter"), icon: Share2 },
    { key: "seo", title: t("tabSeo"), icon: Search },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {message && (
        <div
          className={`p-4 rounded-xl text-sm font-medium ${
            message.type === "success" ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Action Bar */}
      <div className="flex justify-between items-center bg-white p-4 border border-neutral-200 rounded-xl shadow-sm">
        <div>
          <h2 className="text-base font-bold text-neutral-900">{t("pageTitle")}</h2>
          <p className="text-xs text-neutral-500">{t("pageSubtitle")}</p>
        </div>
        <button
          onClick={handleSaveSettings}
          disabled={saving}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1e293b] hover:bg-slate-800 text-white text-sm font-medium shadow transition-all disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{t("saveSettings")}</span>
        </button>
      </div>

      {/* Tabs Header */}
      <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
        <div className="flex items-center gap-1 px-3 py-2 border-b border-neutral-100 overflow-x-auto">
          {tabs.map((item) => {
            const Icon = item.icon;
            const isActive = tab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setTab(item.key)}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  isActive
                    ? "bg-[#1F416B] text-white"
                    : "text-neutral-600 hover:text-neutral-800 hover:bg-neutral-50"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.title}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="p-5">
          {/* TAB 1: IDENTITAS */}
          {tab === "identitas" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-6">
                <div className="bg-white border border-neutral-200 rounded-xl p-6">
                  <h3 className="font-bold text-neutral-900 text-base mb-4">{t("identityTitle")}</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-neutral-700 mb-1 block">{t("brandName")}</label>
                      <input
                        type="text"
                        value={settings.storeName || ""}
                        onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
                        className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-neutral-700 mb-1 block">{t("tagline")}</label>
                      <input
                        type="text"
                        value={settings.sloganEn || ""}
                        onChange={(e) => setSettings({ ...settings, sloganEn: e.target.value })}
                        className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-neutral-700 mb-1 block">{t("defaultLanguage")}</label>
                      <select
                        value={settings.defaultLanguage || "id"}
                        onChange={(e) => setSettings({ ...settings, defaultLanguage: e.target.value })}
                        className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg"
                      >
                        <option value="id">Indonesia (ID)</option>
                        <option value="en">English (EN)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Logo & Favicon */}
                <div className="bg-white border border-neutral-200 rounded-xl p-6">
                  <h3 className="font-bold text-neutral-900 text-base mb-4">{t("logoTitle")}</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-neutral-700 mb-1 block">{t("logoUrl")}</label>
                      <input
                        type="text"
                        value={settings.logoUrl || ""}
                        onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })}
                        placeholder="https://..."
                        className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg"
                      />
                      <label className="mt-2 block text-xs font-semibold text-neutral-700">{t("logoFile")}</label>
                      <input type="file" accept="image/*" className="mt-1 w-full text-xs" onChange={(e) => { const file = e.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => setSettings({ ...settings, logoUrl: String(reader.result) }); reader.readAsDataURL(file); }} />
                      {settings.logoUrl && <img src={settings.logoUrl} alt="Logo preview" className="mt-2 h-12 w-12 rounded object-contain" />}
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-neutral-700 mb-1 block">{t("faviconUrl")}</label>
                      <input
                        type="text"
                        value={settings.faviconUrl || ""}
                        onChange={(e) => setSettings({ ...settings, faviconUrl: e.target.value })}
                        placeholder="https://..."
                        className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg"
                      />
                    </div>
                    <div className="border-t border-neutral-100 pt-4">
                      <p className="mb-3 text-xs font-semibold text-neutral-700">{t("catalogControl")}</p>
                      <label className="flex items-center gap-2 text-sm text-neutral-700">
                        <input type="checkbox" checked={settings.showCatalogSearch !== false} onChange={(e) => setSettings({ ...settings, showCatalogSearch: e.target.checked })} />
                        {t("showSearch")}
                      </label>
                      <label className="mt-2 flex items-center gap-2 text-sm text-neutral-700">
                        <input type="checkbox" checked={settings.showCatalogLanguage !== false} onChange={(e) => setSettings({ ...settings, showCatalogLanguage: e.target.checked })} />
                        {t("showLanguage")}
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Kontak */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white border border-neutral-200 rounded-xl p-6">
                  <h3 className="font-bold text-neutral-900 text-base mb-4">{t("contactTitle")}</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-neutral-700 mb-1 block">{t("whatsapp")}</label>
                      <input
                        type="text"
                        value={settings.storePhone || ""}
                        onChange={(e) => setSettings({ ...settings, storePhone: e.target.value })}
                        className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-neutral-700 mb-1 block">{t("email")}</label>
                      <input
                        type="email"
                        value={settings.storeEmail || ""}
                        onChange={(e) => setSettings({ ...settings, storeEmail: e.target.value })}
                        className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-neutral-700 mb-1 block">{t("instagram")}</label>
                      <input
                        type="text"
                        value={settings.instagramUrl || ""}
                        onChange={(e) => setSettings({ ...settings, instagramUrl: e.target.value })}
                        className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-neutral-700 mb-1 block">{t("facebook")}</label>
                      <input
                        type="text"
                        value={settings.facebookUrl || ""}
                        onChange={(e) => setSettings({ ...settings, facebookUrl: e.target.value })}
                        className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: NAVIGASI */}
          {tab === "navigasi" && (
            <div className="space-y-6">
              <div className="bg-white border border-neutral-200 rounded-xl p-6">
                <div className="flex justify-between items-center mb-5">
                  <div>
                    <h3 className="font-bold text-neutral-900 text-base">{t("navTitle")}</h3>
                    <p className="text-xs text-neutral-500">{t("navSubtitle")}</p>
                  </div>
                  <button
                    onClick={handleAddNav}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition"
                  >
                    <PlusCircle className="w-4 h-4" />
                    {t("addMenu")}
                  </button>
                </div>

                <div className="space-y-3">
                  {navItems.map((item) => (
                    <div key={item.id} className="flex flex-col md:flex-row items-center justify-between gap-3 p-4 rounded-lg bg-neutral-50 border border-neutral-200">
                      <div className="flex items-center gap-3 w-full md:w-auto">
                        <GripVertical className="w-4 h-4 text-neutral-300 shrink-0" />
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 w-full">
                          <input
                            type="text"
                            value={item.label_id}
                            onChange={(e) => {
                              const updated = navItems.map((i) => (i.id === item.id ? { ...i, label_id: e.target.value } : i));
                              setNavItems(updated);
                            }}
                            onBlur={() => handleUpdateNav(item)}
                            placeholder="Label ID"
                            className="px-3 py-1.5 text-xs bg-white border border-neutral-200 rounded-lg"
                          />
                          <input
                            type="text"
                            value={item.label_en}
                            onChange={(e) => {
                              const updated = navItems.map((i) => (i.id === item.id ? { ...i, label_en: e.target.value } : i));
                              setNavItems(updated);
                            }}
                            onBlur={() => handleUpdateNav(item)}
                            placeholder="Label EN"
                            className="px-3 py-1.5 text-xs bg-white border border-neutral-200 rounded-lg"
                          />
                          <input
                            type="text"
                            value={item.href}
                            onChange={(e) => {
                              const updated = navItems.map((i) => (i.id === item.id ? { ...i, href: e.target.value } : i));
                              setNavItems(updated);
                            }}
                            onBlur={() => handleUpdateNav(item)}
                            placeholder="URL / Path"
                            className="px-3 py-1.5 text-xs bg-white border border-neutral-200 rounded-lg font-mono"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-3 self-end md:self-center">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={item.isActive}
                            onChange={(e) => {
                              const updated = navItems.map((i) => (i.id === item.id ? { ...i, isActive: e.target.checked } : i));
                              setNavItems(updated);
                              handleUpdateNav({ ...item, isActive: e.target.checked });
                            }}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-neutral-900"></div>
                        </label>
                        <button
                          onClick={() => handleDeleteNav(item.id)}
                          className="p-1 text-red-400 hover:text-red-600 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: FOOTER */}
          {tab === "footer" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
                <h3 className="font-bold text-neutral-900 text-base mb-2">{t("footerTitle")}</h3>
                <div>
                  <label className="text-xs font-semibold text-neutral-700 mb-1 block">{t("footerDescId")}</label>
                  <textarea
                    rows={3}
                    value={settings.footerDescription || ""}
                    onChange={(e) => setSettings({ ...settings, footerDescription: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-neutral-700 mb-1 block">{t("footerDescEn")}</label>
                  <textarea
                    rows={3}
                    value={settings.footerDescriptionEn || ""}
                    onChange={(e) => setSettings({ ...settings, footerDescriptionEn: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-neutral-700 mb-1 block">{t("footerSubtitle")}</label>
           <input type="text" value={settings.footerSubtitle || ""} onChange={(e) => setSettings({ ...settings, footerSubtitle: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg" placeholder="Quality Wholesale Snack Center" />
         </div>
         <div className="border-t pt-4">
           <h4 className="font-bold text-neutral-800 text-sm mb-3">{t("footerContact")}</h4>
           <div className="space-y-3">
             <input type="text" value={settings.contactAddress || ""} onChange={(e) => setSettings({ ...settings, contactAddress: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg" placeholder="Alamat" />
             <input type="text" value={settings.contactPhone || ""} onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg" placeholder="Nomor telepon" />
             <input type="email" value={settings.contactEmail || ""} onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg" placeholder="Email" />
             <input type="text" value={settings.contactWhatsApp || ""} onChange={(e) => setSettings({ ...settings, contactWhatsApp: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg" placeholder="WhatsApp" />
           </div>
         </div>
         <div>
           <label className="text-xs font-semibold text-neutral-700 mb-1 block">{t("footerMini")}
                 <textarea rows={2} value={settings.footerMiniDescription || ""} onChange={(e) => setSettings({ ...settings, footerMiniDescription: e.target.value })} className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg" placeholder="Main providers of ..." />
                 <div className="border-t pt-4">
                   <h4 className="font-bold text-neutral-800 text-sm mb-3">{t("footerNav")}</h4>
                   {[1, 2, 3, 4].map((n) => (
                     <div key={n} className="grid grid-cols-2 gap-2 mb-2">
                       <input type="text" value={(settings[`footerProduct${n}Label` as keyof typeof settings] ?? "") as string} onChange={(e) => setSettings({ ...settings, [`footerProduct${n}Label`]: e.target.value })} className="px-3 py-2 text-sm border border-neutral-200 rounded-lg" placeholder={t("footerProductLabel")} />
                       <input type="text" value={(settings[`footerProduct${n}Url` as keyof typeof settings] ?? "") as string} onChange={(e) => setSettings({ ...settings, [`footerProduct${n}Url`]: e.target.value })} className="px-3 py-2 text-sm border border-neutral-200 rounded-lg font-mono" placeholder={t("footerProductUrl")} />
                     </div>
                   ))}
                 </div>
                 <label className="text-xs font-semibold text-neutral-700 mb-1 block">{t("copyrightId")}</label></label>
                  <input
                    type="text"
                    value={settings.rights || ""}
                    onChange={(e) => setSettings({ ...settings, rights: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-neutral-700 mb-1 block">{t("copyrightEn")}</label>
                  <input
                    type="text"
                    value={settings.rightsEn || ""}
                    onChange={(e) => setSettings({ ...settings, rightsEn: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-neutral-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="lg:col-span-5 bg-white border border-neutral-200 rounded-xl p-6">
                <h3 className="font-bold text-neutral-900 text-base mb-4">{t("preview")}</h3>
                <div className="bg-[#0b1528] rounded-xl p-5 text-neutral-300 text-xs space-y-4">
                  <div>
                    <div className="text-white font-bold text-sm mb-1">{settings.storeName || t("previewBrand")}</div>
                    <div className="text-neutral-400">{settings.footerDescription || t("previewDefault")}</div>
                  </div>
                  <div className="text-neutral-500 text-[11px]">
                    © {new Date().getFullYear()} {settings.storeName || t("previewBrand")}. {settings.rights || t("previewRights")}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SEO */}
          {tab === "seo" && (
            <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
              <h3 className="font-bold text-neutral-900 text-base">{t("seoTitle")}</h3>
              <p className="text-xs text-neutral-500">{t("seoSubtitle")}</p>
              <div className="p-4 bg-blue-50/50 rounded-lg border border-blue-100 text-xs text-blue-900">
                {t("seoNote")}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
