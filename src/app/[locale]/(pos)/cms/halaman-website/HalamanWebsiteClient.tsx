"use client";

import { useState, useEffect } from "react";
import { Upload, X, Image as ImageIcon, ExternalLink, Languages, Save, ChevronRight, MessagesSquare, Mail, Globe, Pencil, Trash2, ToggleLeft, ToggleRight } from "lucide-react";
import PageHeader from "@/components/pos/PageHeader";
import { updateWebsiteSetting } from "@/actions/cms";

type MediaItem = {
  id: string;
  name: string;
  url: string;
  alt: string;
  category: string;
};

export function HalamanWebsiteClient({ locale, tab, initialSettings }: { locale: string; tab: string; initialSettings: any }) {
  const [selectedLanguage, setSelectedLanguage] = useState<"id" | "en">("id");
  const [settings, setSettings] = useState(initialSettings);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [showMediaPicker, setShowMediaPicker] = useState<{ field: string; imageType: "heroImage" | "aboutImage" } | null>(null);

  useEffect(() => {
    fetchMedia();
  }, []);

  const fetchMedia = async () => {
    try {
      const res = await fetch("/api/media");
      if (res.ok) {
        const data = await res.json();
        setMediaItems(data);
      }
    } catch (error) {
      console.error("Failed to fetch media:", error);
    }
  };

  const calculateCompleteness = () => {
    if (!settings) return { filled: 0, total: 0, percent: 0 };
    const isId = selectedLanguage === "id";
    const checks = {
      beranda: [
        isId ? settings.heroTitle : settings.heroTitleEn,
        isId ? settings.heroSubtitle : settings.heroSubtitleEn,
        settings.heroImage,
        isId ? settings.aboutTitle : settings.aboutTitleEn,
        isId ? settings.aboutDescription : settings.aboutDescriptionEn,
        settings.aboutImage,
        isId ? settings.ctaTitle : settings.ctaTitleEn,
        isId ? settings.ctaSubtitle : settings.ctaSubtitleEn,
        settings.ctaWhatsApp,
      ],
      "tentang-kami": [
        isId ? settings.aboutTitle : settings.aboutTitleEn,
        isId ? settings.aboutDescription : settings.aboutDescriptionEn,
        settings.aboutImage,
      ],
      kontak: [
        settings.contactPhone ?? settings.storePhone,
        settings.contactEmail ?? settings.storeEmail,
        settings.contactAddress ?? settings.storeAddress,
        settings.contactWhatsApp ?? settings.ctaWhatsApp,
        settings.contactHours,
        settings.ctaTitle ?? settings.ctaTitleEn,
        settings.ctaSubtitle ?? settings.ctaSubtitleEn,
      ],
    } as Record<string, any[]>;
    const values = checks[tab] ?? [];
    const filled = values.filter((v) => typeof v === "string" && v.trim().length > 0).length;
    return { filled, total: values.length, percent: values.length ? Math.round((filled / values.length) * 100) : 0 };
  };

  const completeness = calculateCompleteness();

  const tabs = [
    { key: "beranda", title: "Beranda", icon: Globe },
    { key: "tentang-kami", title: "Tentang Kami", icon: ChevronRight },
    { key: "faq", title: "FAQ", icon: MessagesSquare },
    { key: "kontak", title: "Kontak", icon: Mail },
  ];

  const activeTab = tabs.find((t) => t.key === tab) || tabs[0];
  const ActiveIcon = activeTab.icon;

  const handleSave = async (data: any) => {
    setIsSaving(true);
    setSaveMessage(null);
    try {
      await updateWebsiteSetting(locale, selectedLanguage, data);
      setSaveMessage("Perubahan berhasil disimpan!");
      setSettings((prev: any) => ({ ...prev, ...data }));
    } catch (e) {
      setSaveMessage("Gagal menyimpan perubahan.");
    } finally {
      setIsSaving(false);
    }
  };

  const openMediaPicker = (field: string, imageType: "heroImage" | "aboutImage") => {
    setShowMediaPicker({ field, imageType });
    fetchMedia();
  };

  const selectMedia = (media: MediaItem) => {
    if (showMediaPicker) {
      const field = showMediaPicker.field;
      if (field.startsWith("aboutGallery")) {
        const index = Number(field.replace("aboutGallery", ""));
        const urls = (settings?.aboutGallery || "").split(",");
        urls[index] = media.url;
        const aboutGallery = urls.slice(0, 3).join(",");
        handleSave({ aboutGallery });
        setSettings((prev: any) => ({ ...prev, aboutGallery }));
      } else {
        handleSave({ [field]: media.url });
        setSettings((prev: any) => ({ ...prev, [field]: media.url }));
      }
      setShowMediaPicker(null);
    }
  };

  return (
    <div className="p-4 md:p-6 min-w-0">
      <div className="max-w-6xl mx-auto flex flex-col gap-6 min-w-0">
        <PageHeader
          title="Halaman Website"
          subtitle={`Kelola konten halaman ${activeTab.title} dalam bahasa ${selectedLanguage === "id" ? "Indonesia" : "English"}`}
          icon={<ActiveIcon className="w-5 h-5" />}
          action={
            <div className="flex items-center gap-2">
              <button
                className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-neutral-600 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors"
                onClick={() => setSelectedLanguage(selectedLanguage === "id" ? "en" : "id")}
              >
                <Languages className="w-4 h-4" />
                {selectedLanguage === "id" ? "English" : "Indonesia"}
              </button>
              <span className={`px-3 py-2 text-xs font-semibold rounded-lg ${completeness.percent === 100 ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
                Kelengkapan: {completeness.filled}/{completeness.total} ({completeness.percent}%)
              </span>
              <a href={`/${locale}`} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-sm font-medium shadow-sm">
                <ExternalLink className="w-4 h-4" />
                <span>Pratinjau</span>
              </a>
            </div>
          }
        />

        <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
          <div className="flex items-center gap-1 px-3 py-2 border-b border-neutral-100 overflow-x-auto">
            {tabs.map((t) => (
              <a
                key={t.key}
                href={`/${locale}/cms/halaman-website?tab=${t.key}`}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  tab === t.key ? "bg-[#1F416B] text-white" : "text-neutral-600 hover:bg-neutral-50"
                }`}
              >
                <t.icon className="w-4 h-4" />
                <span>{t.title}</span>
              </a>
            ))}
          </div>

          <div className="p-6">
            {saveMessage && (
              <div className={`mb-4 px-4 py-2 rounded-lg text-sm ${saveMessage.includes("berhasil") ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}>
                {saveMessage}
              </div>
            )}
            {tab === "beranda" && <BerandaEditor settings={settings} lang={selectedLanguage} onSave={handleSave} saving={isSaving} openMediaPicker={openMediaPicker} />}
            {tab === "tentang-kami" && <TentangKamiEditor settings={settings} lang={selectedLanguage} onSave={handleSave} saving={isSaving} openMediaPicker={openMediaPicker} />}
            {tab === "faq" && <FAQEditor locale={locale} lang={selectedLanguage} />}
            {tab === "kontak" && <KontakEditor settings={settings} lang={selectedLanguage} onSave={handleSave} saving={isSaving} />}
          </div>
        </div>

        {/* Media Picker Modal */}
        {showMediaPicker && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-3xl w-full max-h-[80vh] flex flex-col">
              <div className="p-4 border-b border-neutral-200 flex items-center justify-between sticky top-0 bg-white">
                <h3 className="text-lg font-semibold">Pilih Gambar dari Media Library</h3>
                <button onClick={() => setShowMediaPicker(null)} className="p-2 hover:bg-neutral-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 overflow-y-auto">
                {mediaItems.length === 0 ? (
                  <div className="text-center py-8 text-neutral-500">Belum ada media. Upload di Media Library.</div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    {mediaItems.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => selectMedia(item)}
                        className="relative aspect-square border-2 border-neutral-200 rounded-lg overflow-hidden hover:border-blue-500 transition-colors"
                      >
                        <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2">
                          <div className="text-xs font-medium text-white truncate">{item.name}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function BerandaEditor({ settings, lang, onSave, saving, openMediaPicker }: { settings: any; lang: "id" | "en"; onSave: Function; saving: boolean; openMediaPicker: Function }) {
  const pick = (idVal: any, enVal: any) => lang === "id" ? (idVal ?? enVal ?? "") : (enVal ?? idVal ?? "");
  const [form, setForm] = useState({
    heroTitle: pick(settings?.heroTitle, settings?.heroTitleEn),
    heroSubtitle: pick(settings?.heroSubtitle, settings?.heroSubtitleEn),
    heroImage: settings?.heroImage ?? "",
    aboutTitle: pick(settings?.aboutTitle, settings?.aboutTitleEn),
    aboutDescription: pick(settings?.aboutDescription, settings?.aboutDescriptionEn),
    aboutImage: settings?.aboutImage ?? "",
    ctaTitle: pick(settings?.ctaTitle, settings?.ctaTitleEn),
    ctaSubtitle: pick(settings?.ctaSubtitle, settings?.ctaSubtitleEn),
    ctaWhatsApp: settings?.ctaWhatsApp ?? "",
    ctaButton: pick(settings?.ctaButton, settings?.ctaButtonEn),
    // Sections
    categoryTitle: pick(settings?.categoryTitle, settings?.categoryTitleEn),
    featuredTitle: pick(settings?.featuredTitle, settings?.featuredTitleEn),
    laris: pick(settings?.laris, settings?.larisEn),
    moreCategories: pick(settings?.moreCategories, settings?.moreCategoriesEn),
    aboutBadge: pick(settings?.aboutBadge, settings?.aboutBadgeEn),
    aboutCta: pick(settings?.aboutCta, settings?.aboutCtaEn),
  });

  const [whyUs, setWhyUs] = useState<any[]>([]);
  const [heroBadges, setHeroBadges] = useState<string[]>([]);
  const [whyTitle, setWhyTitle] = useState(pick(settings?.whyTitleId, settings?.whyTitleEn) || "");

  useEffect(() => {
    setForm({
      heroTitle: pick(settings?.heroTitle, settings?.heroTitleEn),
      heroSubtitle: pick(settings?.heroSubtitle, settings?.heroSubtitleEn),
      heroImage: settings?.heroImage ?? "",
      aboutTitle: pick(settings?.aboutTitle, settings?.aboutTitleEn),
      aboutDescription: pick(settings?.aboutDescription, settings?.aboutDescriptionEn),
      aboutImage: settings?.aboutImage ?? "",
      ctaTitle: pick(settings?.ctaTitle, settings?.ctaTitleEn),
      ctaSubtitle: pick(settings?.ctaSubtitle, settings?.ctaSubtitleEn),
      ctaWhatsApp: settings?.ctaWhatsApp ?? "",
      ctaButton: pick(settings?.ctaButton, settings?.ctaButtonEn),
      // Sections
      categoryTitle: pick(settings?.categoryTitle, settings?.categoryTitleEn),
      featuredTitle: pick(settings?.featuredTitle, settings?.featuredTitleEn),
      laris: pick(settings?.laris, settings?.larisEn),
      moreCategories: pick(settings?.moreCategories, settings?.moreCategoriesEn),
      aboutBadge: pick(settings?.aboutBadge, settings?.aboutBadgeEn),
      aboutCta: pick(settings?.aboutCta, settings?.aboutCtaEn),
    });

    setWhyTitle(pick(settings?.whyTitleId, settings?.whyTitleEn) || "");

    try {
      setWhyUs(settings?.whyUsItems ? JSON.parse(settings.whyUsItems) : []);
    } catch (e) {
      console.error("Parse error", e);
    }

    setHeroBadges([
      pick(settings?.heroBadge1, settings?.heroBadge1En) || "",
      pick(settings?.heroBadge2, settings?.heroBadge2En) || "",
      pick(settings?.heroBadge3, settings?.heroBadge3En) || "",
    ]);
  }, [lang, settings]);

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleWhyChange = (index: number, field: string, val: string) => {
    const updated = [...whyUs];
    updated[index] = { ...updated[index], [field]: val };
    setWhyUs(updated);
  };

  const addWhy = () => setWhyUs([...whyUs, { titleId: "", titleEn: "", descId: "", descEn: "", icon: "Star" }]);
  const removeWhy = (index: number) => setWhyUs(whyUs.filter((_, i) => i !== index));

  const handleBadgeChange = (index: number, val: string) => {
    const updated = [...heroBadges];
    updated[index] = val;
    setHeroBadges(updated);
  };

  const onLocalSave = () => {
    onSave({
      ...form,
      whyUsItems: JSON.stringify(whyUs),
      ...(lang === "id" ? {
        whyTitleId: whyTitle,
        heroBadge1: heroBadges[0] ?? "",
        heroBadge2: heroBadges[1] ?? "",
        heroBadge3: heroBadges[2] ?? "",
      } : {
        whyTitleEn: whyTitle,
        heroBadge1En: heroBadges[0] ?? "",
        heroBadge2En: heroBadges[1] ?? "",
        heroBadge3En: heroBadges[2] ?? "",
      }),
    });
  };

  const ImageField = (props: { label: string; value: string; fieldName: string; imageType: "heroImage" | "aboutImage" }) => {
    const { label, value, fieldName, imageType } = props;
    return (
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-700 mb-1 block">{label}</label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={value}
            onChange={(e) => update(fieldName, e.target.value)}
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-600 font-mono"
          />
          <button
            type="button"
            onClick={() => openMediaPicker(fieldName, imageType)}
            className="px-3 py-2 bg-neutral-100 hover:bg-neutral-200 text-sm font-medium text-neutral-700 rounded-lg transition-colors"
          >
            <ImageIcon className="w-4 h-4" />
            <span className="ml-1">Pilih</span>
          </button>
        </div>
        {value && (
          <div className="relative w-48 h-24 rounded-lg overflow-hidden border border-neutral-200">
            <img src={value} alt="" className="w-full h-full object-cover" />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-neutral-900">Hero Section</h3>
          <p className="text-xs text-neutral-500 mt-0.5">Banner utama halaman Beranda.</p>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Headline</label>
          <input type="text" value={form.heroTitle} onChange={(e) => update("heroTitle", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium" />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Deskripsi</label>
          <textarea rows={3} value={form.heroSubtitle} onChange={(e) => update("heroSubtitle", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700" />
        </div>
        {ImageField({ label: "Gambar Hero", value: form.heroImage, fieldName: "heroImage", imageType: "heroImage" })}
      </div>

      <div className="border-t border-slate-200 pt-4 space-y-3">
        <div className="text-sm font-bold text-slate-900">Badge Hero</div>
        {heroBadges.map((badge, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 w-6">{i + 1}.</span>
            <input type="text" value={badge} onChange={(e) => handleBadgeChange(i, e.target.value)} className="flex-1 px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg" placeholder={`Badge Hero ${i + 1}`} />
          </div>
        ))}
      </div>

      <div className="border-t border-slate-200 pt-4 space-y-3">
        <div className="text-sm font-bold text-slate-900">Judul Why Choose Us</div>
        <input type="text" value={whyTitle} onChange={(e) => setWhyTitle(e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg" placeholder="Kenapa Memilih Kami?" />
      </div>

      <div className="border-t border-slate-200 pt-4 space-y-3">
        <div className="text-sm font-bold text-slate-900">Partner Terbaik</div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Judul</label>
          <input type="text" value={form.aboutTitle} onChange={(e) => update("aboutTitle", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium" />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Deskripsi</label>
          <textarea rows={3} value={form.aboutDescription} onChange={(e) => update("aboutDescription", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700" />
        </div>
        {ImageField({ label: "Gambar Partner", value: form.aboutImage, fieldName: "aboutImage", imageType: "aboutImage" })}
      </div>


      <div className="border-t border-slate-200 pt-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-sm font-bold text-slate-900">Kenapa Memilih Kami (Why Us)</div>
          <button type="button" onClick={addWhy} className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-xs font-semibold rounded-lg">
            + Tambah Item
          </button>
        </div>
        {whyUs.map((item, i) => (
          <div key={i} className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2 relative">
            <button type="button" onClick={() => removeWhy(i)} className="absolute top-2 right-2 text-red-500 hover:text-red-700 text-xs font-bold">Hapus</button>
            <div className="grid grid-cols-2 gap-2">
              <input type="text" value={lang === "id" ? (item.titleId ?? "") : (item.titleEn ?? item.titleId ?? "")} onChange={(e) => handleWhyChange(i, lang === "id" ? "titleId" : "titleEn", e.target.value)} placeholder="Judul" className="px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg" />
              <input type="text" value={item.icon ?? ""} onChange={(e) => handleWhyChange(i, "icon", e.target.value)} placeholder="Icon (mis. Star)" className="px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg font-mono" />
            </div>
            <textarea rows={2} value={lang === "id" ? (item.descId ?? "") : (item.descEn ?? item.descId ?? "")} onChange={(e) => handleWhyChange(i, lang === "id" ? "descId" : "descEn", e.target.value)} placeholder="Deskripsi" className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg" />
          </div>
        ))}
      </div>



      <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
        <button className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition" disabled={saving}>
          Batal
        </button>
        <button className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#1e293b] hover:bg-slate-800 rounded-lg shadow transition" onClick={() => onSave(form)} disabled={saving}>
          <Save className="w-4 h-4" />
          {saving ? "Menyimpan..." : "Simpan & Terapkan Perubahan"}
        </button>
      </div>
    </div>
  );
}

function TentangKamiEditor({ settings, lang, onSave, saving, openMediaPicker }: { settings: any; lang: "id" | "en"; onSave: Function; saving: boolean; openMediaPicker: Function }) {
  const pick = (idVal: any, enVal: any) => lang === "id" ? (idVal ?? enVal ?? "") : (enVal ?? idVal ?? "");
  const [form, setForm] = useState({
    aboutTitle: pick(settings?.aboutTitle, settings?.aboutTitleEn),
    aboutDescription: pick(settings?.aboutDescription, settings?.aboutDescriptionEn),
    aboutImage: settings?.aboutImage ?? "",
    heroDesc: pick(settings?.heroDesc, settings?.heroDescEn),
    // profileBadge: pick(settings?.profileBadge, settings?.profileBadgeEn),
    profileTitle: pick(settings?.profileTitle, settings?.profileTitleEn),
    profileDescription: pick(settings?.profileDescription, settings?.profileDescriptionEn),
    profileImage: settings?.profileImage ?? "",
    aboutGallery: settings?.aboutGallery ?? "",
    galleryTitle: pick(settings?.galleryTitle, settings?.galleryTitleEn),
    misiTitle: pick(settings?.misiTitle, settings?.misiTitleEn),
    misiDesc: pick(settings?.misiDesc, settings?.misiDescEn),
    valueTitle: pick(settings?.valueTitle, settings?.valueTitleEn),
    valueItems: pick(settings?.valueItems, settings?.valueItemsEn),
  });

  useEffect(() => {
    setForm({
      aboutTitle: pick(settings?.aboutTitle, settings?.aboutTitleEn),
      aboutDescription: pick(settings?.aboutDescription, settings?.aboutDescriptionEn),
      aboutImage: settings?.aboutImage ?? "",
      profileImage: settings?.profileImage ?? "",
      aboutGallery: settings?.aboutGallery ?? "",
      profileDescription: pick(settings?.profileDescription, settings?.profileDescriptionEn),
      heroDesc: pick(settings?.heroDesc, settings?.heroDescEn),
      // profileBadge: pick(settings?.profileBadge, settings?.profileBadgeEn),
      profileTitle: pick(settings?.profileTitle, settings?.profileTitleEn),
      galleryTitle: pick(settings?.galleryTitle, settings?.galleryTitleEn),
      misiTitle: pick(settings?.misiTitle, settings?.misiTitleEn),
      misiDesc: pick(settings?.misiDesc, settings?.misiDescEn),
      valueTitle: pick(settings?.valueTitle, settings?.valueTitleEn),
      valueItems: pick(settings?.valueItems, settings?.valueItemsEn),
    });
  }, [lang, settings]);

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-bold text-neutral-900">Hero Banner</h3>
        <p className="text-xs text-neutral-500 mt-0.5">Banner utama halaman Tentang Kami.</p>
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-700 mb-1 block">Judul</label>
        <input type="text" value={form.aboutTitle} onChange={(e) => update("aboutTitle", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium" />
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-700 mb-1 block">Deskripsi</label>
        <textarea rows={3} value={form.aboutDescription} onChange={(e) => update("aboutDescription", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700" />
      </div>

      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-700 mb-1 block">URL Gambar Background</label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={form.aboutImage}
            onChange={(e) => update("aboutImage", e.target.value)}
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-600 font-mono"
          />
          <button
            type="button"
            onClick={() => openMediaPicker("aboutImage", "aboutImage")}
            className="px-3 py-2 bg-neutral-100 hover:bg-neutral-200 text-sm font-medium text-neutral-700 rounded-lg transition-colors"
          >
            <ImageIcon className="w-4 h-4" />
            <span className="ml-1">Pilih</span>
          </button>
        </div>
        {form.aboutImage && (
          <div className="relative w-48 h-24 rounded-lg overflow-hidden border border-neutral-200">
            <img src={form.aboutImage} alt="" className="w-full h-full object-cover" />
          </div>
        )}
      </div>

      <div className="border-t border-slate-200 pt-4 space-y-3">
        <div className="text-sm font-bold text-slate-900">Profil Perusahaan</div>
        <div>

        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Judul Profil</label>
          <input type="text" value={form.profileTitle} onChange={(e) => update("profileTitle", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium" />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Deskripsi Profil</label>
          <textarea rows={4} value={form.profileDescription} onChange={(e) => update("profileDescription", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg" />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Foto di Samping Profil</label>
          <div className="flex items-center gap-2">
            <input type="text" value={form.profileImage} onChange={(e) => update("profileImage", e.target.value)} placeholder="URL gambar" className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg font-mono" />
            <button type="button" onClick={() => openMediaPicker("profileImage", "aboutImage")} className="px-3 py-2 bg-neutral-100 rounded-lg"><ImageIcon className="w-4 h-4" /></button>
          </div>
          {form.profileImage && <img src={form.profileImage} alt="" className="mt-2 w-48 h-32 object-cover rounded-lg" />}
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">3 Foto Berjajar</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[0, 1, 2].map((index) => {
              const galleryUrls = (form.aboutGallery || "").split(",");
              const value = galleryUrls[index]?.trim() || "";
              const updateGallery = (nextValue: string) => {
                const next = [0, 1, 2].map((i) => i === index ? nextValue : (galleryUrls[i]?.trim() || ""));
                update("aboutGallery", next.join(","));
              };
              return (
                <div key={index} className="space-y-2">
                  <span className="text-xs font-semibold text-slate-600">Foto {index + 1}</span>
                  <input type="text" value={value} onChange={(e) => updateGallery(e.target.value)} placeholder="URL gambar" className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg font-mono" />
                  <button type="button" onClick={() => openMediaPicker(`aboutGallery${index}`, "aboutImage")} className="w-full px-3 py-2 bg-neutral-100 hover:bg-neutral-200 text-xs font-medium rounded-lg flex items-center justify-center gap-1">
                    <ImageIcon className="w-4 h-4" /> Pilih Media
                  </button>
                  {value && <img src={value} alt={`Foto ${index + 1}`} className="w-full h-28 object-cover rounded-lg border border-neutral-200" />}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200 pt-4 space-y-3">
        <div className="text-sm font-bold text-slate-900">Visi & Misi</div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Judul</label>
          <input type="text" value={form.misiTitle} onChange={(e) => update("misiTitle", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium" />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Deskripsi</label>
          <textarea rows={3} value={form.misiDesc} onChange={(e) => update("misiDesc", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700" />
        </div>
      </div>

      <div className="border-t border-slate-200 pt-4 space-y-3">
        <div className="text-sm font-bold text-slate-900">Galeri & Nilai</div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Judul Galeri</label>
          <input type="text" value={form.galleryTitle} onChange={(e) => update("galleryTitle", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium" />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Judul Nilai</label>
          <input type="text" value={form.valueTitle} onChange={(e) => update("valueTitle", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium" />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Item Nilai (pisahkan dengan koma)</label>
          <textarea rows={2} value={form.valueItems} onChange={(e) => update("valueItems", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700" />
        </div>
      </div>

      <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
        <button className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition" disabled={saving}>
          Batal
        </button>
        <button className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#1e293b] hover:bg-slate-800 rounded-lg shadow transition" onClick={() => onSave(form)} disabled={saving}>
          <Save className="w-4 h-4" />
          {saving ? "Menyimpan..." : "Simpan & Terapkan Perubahan"}
        </button>
      </div>
    </div>
  );
}

function FAQEditor({ locale, lang }: { locale: string; lang: "id" | "en" }) {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const showToast = (type: "success" | "error", msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3000);
  };
  const [open, setOpen] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [showCatModal, setShowCatModal] = useState<any>(null); // null | { name, nameEn, id? }
  const [newCatName, setNewCatName] = useState("");
  const [newCatNameEn, setNewCatNameEn] = useState("");

  const load = async () => { 
    const r = await fetch('/api/faq/categories?all=true', { cache: 'no-store' }); 
    if (r.ok) setCategories(await r.json()); 
    setLoading(false); 
  };
  useEffect(() => { load(); }, []);

  const update = (catId: string, id: string, key: string, value: any) => 
    setCategories(cs => cs.map(c => c.id === catId ? { ...c, faqs: c.faqs.map((q: any) => q.id === id ? { ...q, [key]: value } : q) } : c));

  const add = async (categoryId: string) => { 
    await fetch('/api/faq', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ categoryId, question: '', questionEn: '', answer: '', answerEn: '', order: 0, isActive: true }) }); 
    load(); 
  };
  
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName) return;
    const isEdit = !!showCatModal?.id;
    const url = isEdit ? `/api/faq/categories/${showCatModal.id}` : '/api/faq/categories';
    const method = isEdit ? 'PUT' : 'POST';
    
    await fetch(url, { 
      method, 
      headers: { 'Content-Type': 'application/json' }, 
      body: JSON.stringify({ 
        name: newCatName, 
        nameEn: newCatNameEn || newCatName, 
        order: isEdit ? showCatModal.order : categories.length + 1,
        isActive: isEdit ? showCatModal.isActive : true
      }) 
    });
    setNewCatName("");
    setNewCatNameEn("");
    setShowCatModal(null);
    load();
  };

  const removeCategory = async (id: string) => {
    if (!confirm('Hapus kategori ini? Seluruh FAQ di dalamnya juga akan terhapus.')) return;
    await fetch(`/api/faq/categories/${id}`, { method: 'DELETE' });
    load();
  };

  const toggleCategory = async (c: any) => {
    await fetch(`/api/faq/categories/${c.id}`, { 
      method: 'PUT', 
      headers: { 'Content-Type': 'application/json' }, 
      body: JSON.stringify({ ...c, isActive: !c.isActive }) 
    });
    load();
  };

  const remove = async (id: string) => { if (confirm('Hapus FAQ ini?')) { await fetch('/api/faq/' + id, { method: 'DELETE' }); load(); } };
  const toggle = async (q: any) => { await fetch('/api/faq/' + q.id, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...q, isActive: !q.isActive }) }); load(); };
  const save = async () => {
    setSaving(true);
    try {
      const responses = await Promise.all(categories.flatMap(c => c.faqs.map((q: any) => fetch('/api/faq/' + q.id, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(q) }))));
      if (responses.every(r => r.ok)) {
        showToast("success", "FAQ berhasil disimpan.");
      } else {
        showToast("error", "Gagal menyimpan sebagian FAQ.");
      }
    } catch {
      showToast("error", "Gagal menyimpan FAQ.");
    } finally {
      setSaving(false);
      load();
    }
  };

  if (loading) return <div className="text-sm text-slate-500">Memuat FAQ...</div>;
  const qLabel = lang === "en" ? "questionEn" : "question";
  const aLabel = lang === "en" ? "answerEn" : "answer";

  return <div className="space-y-5">
    <div className="flex items-center justify-between">
      <p className="text-sm text-slate-500">Kelola FAQ berdasarkan kategori.</p>
      <div className="flex gap-2">
        <button onClick={() => { setShowCatModal({}); setNewCatName(""); setNewCatNameEn(""); }} className="rounded-lg bg-white border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">+ Kategori</button>
        <button onClick={save} disabled={saving} className="rounded-lg bg-[#1F416B] px-5 py-2 text-sm font-semibold text-white hover:bg-[#183456]">{saving ? "Menyimpan..." : "Simpan"}</button>
      </div>
    </div>

    {showCatModal && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <form onSubmit={handleSaveCategory} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4">
          <h3 className="text-lg font-bold text-slate-900">{showCatModal.id ? "Edit Kategori" : "Tambah Kategori FAQ"}</h3>
          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1">Nama Kategori (ID)</label>
            <input type="text" value={newCatName} onChange={e => setNewCatName(e.target.value)} required className="w-full rounded-lg border border-slate-200 p-2.5 text-sm" placeholder="Contoh: Umum" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1">Category Name (EN)</label>
            <input type="text" value={newCatNameEn} onChange={e => setNewCatNameEn(e.target.value)} className="w-full rounded-lg border border-slate-200 p-2.5 text-sm" placeholder="Example: General" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowCatModal(null)} className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-600">Batal</button>
            <button type="submit" className="rounded-lg bg-[#1F416B] px-4 py-2 text-sm font-semibold text-white">Simpan</button>
          </div>
        </form>
      </div>
    )}

    {categories.map(c => <section key={c.id} className={`rounded-xl border p-4 transition-opacity ${c.isActive ? 'border-slate-200 bg-white' : 'border-dashed border-slate-300 bg-slate-50 opacity-75'}`}>
      <div className="mb-3 flex items-center justify-between">
        <h3 className={`font-bold ${c.isActive ? 'text-slate-900' : 'text-slate-500 italic'}`}>
          {lang === "en" ? c.nameEn : c.name} {!c.isActive && "(Nonaktif)"}
        </h3>
        <div className="flex gap-1">
          <button onClick={() => { setShowCatModal(c); setNewCatName(c.name); setNewCatNameEn(c.nameEn || ""); }} className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-blue-600" title="Edit Kategori"><Pencil className="h-4 w-4" /></button>
          <button onClick={() => removeCategory(c.id)} className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500" title="Hapus Kategori"><Trash2 className="h-4 w-4" /></button>
          <button onClick={() => toggleCategory(c)} className="rounded p-1.5 text-slate-400 hover:bg-amber-50 hover:text-amber-600" title={c.isActive ? "Nonaktifkan Kategori" : "Aktifkan Kategori"}>{c.isActive ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}</button>
        </div>
      </div>
      <div className="space-y-2">
        {c.faqs.map((q: any) => <div key={q.id} className="rounded-lg border border-slate-200 p-3 bg-white">
          <div className="flex items-center gap-2">
            <button className="flex-1 text-left text-sm font-medium" onClick={() => { if (editing !== q.id) setOpen(open === q.id ? null : q.id); }}>
              {q[qLabel] || "(Kosong)"} {!q.isActive && <span className="text-xs text-red-500 ml-2">(Nonaktif)</span>}
            </button>
            <div className="flex gap-0.5">
              <button className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-blue-600" onClick={() => { setEditing(editing === q.id ? null : q.id); setOpen(q.id); }} title="Edit"><Pencil className="h-4 w-4" /></button>
              <button className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500" onClick={() => remove(q.id)} title="Hapus"><Trash2 className="h-4 w-4" /></button>
              <button className="rounded p-1.5 text-slate-400 hover:bg-amber-50 hover:text-amber-600" onClick={() => toggle(q)} title={q.isActive ? "Nonaktifkan" : "Aktifkan"}>{q.isActive ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}</button>
            </div>
          </div>
          {(open === q.id || editing === q.id) && <div className="mt-2 border-t pt-2">
            {editing === q.id ? (
              <div className="space-y-2">
                <input value={q[qLabel]} onChange={e => update(c.id, q.id, qLabel, e.target.value)} placeholder="Pertanyaan" className="w-full rounded-lg border p-2 text-sm" />
                <textarea value={q[aLabel]} onChange={e => update(c.id, q.id, aLabel, e.target.value)} placeholder="Jawaban" className="w-full rounded-lg border p-2 text-sm" rows={2} />
              </div>
            ) : <p className="text-sm text-slate-600">{q[aLabel] || "(Jawaban kosong)"}</p>}
          </div>}
        </div>)}
      </div>
      <button onClick={() => add(c.id)} className="mt-3 text-sm font-medium text-blue-700 hover:underline">+ Tambah pertanyaan</button>
    </section>)}

    {toast && (
      <div className={`fixed bottom-6 right-6 z-50 rounded-lg px-5 py-3 text-sm font-medium text-white shadow-lg transition-all ${toast.type === "success" ? "bg-green-600" : "bg-red-600"}`}>
        {toast.msg}
      </div>
    )}
  </div>;
}

/*
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const res = await fetch("/api/faq/categories?all=true", { cache: "no-store" });
    if (res.ok) setCategories(await res.json());
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const updateQuestion = (catId: string, faqId: string, key: string, value: any) => {
    setCategories((items) =>
      items.map((c) =>
        c.id === catId
          ? { ...c, faqs: c.faqs?.map((q: any) => (q.id === faqId ? { ...q, [key]: value } : q)) }
          : c
      )
    );
  };

  const saveAll = async () => {
    setSaving(true);
    await Promise.all(categories.flatMap((category) => (category.faqs || []).map((q: any) =>
      fetch(`/api/faq/${q.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(q),
      })
    )));
    setSaving(false);
    load();
  };

  const addQuestion = async (catId: string) => {
    await fetch("/api/faq", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categoryId: catId, question: "", questionEn: "", answer: "", answerEn: "", order: 0, isActive: true }),
    });
    load();
  };

  const removeQuestion = async (id: string) => {
    if (!confirm("Hapus pertanyaan ini?")) return;
    await fetch(`/api/faq/${id}`, { method: "DELETE" });
    load();
  };

  const toggleActive = async (q: any) => {
    await fetch(`/api/faq/${q.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...q, isActive: !q.isActive }),
    });
    load();
  };

  if (loading) return <div className="text-sm text-neutral-500">Memuat FAQ...</div>;

  return (
    <div className="space-y-6">
      <p className="text-sm text-neutral-600">Edit FAQ bilingual. Data tersimpan di database.</p>
      <button onClick={saveAll} disabled={saving} className="rounded bg-[#1F416B] px-5 py-2 text-sm font-semibold text-white disabled:opacity-50">
        {saving ? "Menyimpan..." : "Simpan Semua FAQ"}
      </button>
      {categories.map((category) => (
        <section key={category.id} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="font-bold text-neutral-900">{category.name}</h3>
          {(category.faqs || []).map((q: any) => (
            <div key={q.id} className={`space-y-2 rounded-lg border p-3 ${q.isActive ? "border-slate-200" : "border-dashed border-slate-300 opacity-60"}`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">{q.isActive ? "Aktif" : "Nonaktif"}</span>
                <button
                  onClick={() => toggleActive(q)}
                  className={`rounded px-2 py-1 text-xs font-medium ${q.isActive ? "bg-amber-50 text-amber-700" : "bg-green-50 text-green-700"}`}
                >
                  {q.isActive ? "Nonaktifkan" : "Aktifkan"}
                </button>
              </div>
              <input
                value={q.question || ""}
                onChange={(e) => updateQuestion(category.id, q.id, "question", e.target.value)}
                placeholder="Pertanyaan (ID)"
                className="w-full rounded border border-slate-200 p-2 text-sm"
              />
              <input
                value={q.questionEn || ""}
                onChange={(e) => updateQuestion(category.id, q.id, "questionEn", e.target.value)}
                placeholder="Question (EN)"
                className="w-full rounded border border-slate-200 p-2 text-sm"
              />
              <textarea
                value={q.answer || ""}
                onChange={(e) => updateQuestion(category.id, q.id, "answer", e.target.value)}
                placeholder="Jawaban (ID)"
                className="w-full rounded border border-slate-200 p-2 text-sm"
                rows={2}
              />
              <textarea
                value={q.answerEn || ""}
                onChange={(e) => updateQuestion(category.id, q.id, "answerEn", e.target.value)}
                placeholder="Answer (EN)"
                className="w-full rounded border border-slate-200 p-2 text-sm"
                rows={2}
              />
              <div className="flex gap-2">
                <button onClick={() => removeQuestion(q.id)} className="rounded bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600">
                  Hapus
                </button>
              </div>
            </div>
          ))}
          <button onClick={() => addQuestion(category.id)} className="rounded bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700">
            + Tambah Pertanyaan
          </button>
        </section>
      ))}
    </div>
  );
}

*/

function KontakEditor({ settings, lang, onSave, saving }: { settings: any; lang: "id" | "en"; onSave: Function; saving: boolean }) {
  const pick = (idVal: any, enVal: any) => lang === "id" ? (idVal ?? enVal ?? "") : (enVal ?? idVal ?? "");

  // Parse contactHours: JSON string or raw text "Sen-Jum:08.00-17.00;Sabtu:08.00-14.00;Minggu:07.00-19.00"
  const parseHours = (raw: string | null | undefined) => {
    if (!raw) return { monFri: "", sat: "", sun: "" };
    try {
      const obj = JSON.parse(raw);
      if (typeof obj === "object" && obj !== null) return { monFri: obj.monFri ?? "", sat: obj.sat ?? "", sun: obj.sun ?? "" };
    } catch {}
    // fallback: raw text like "Sen-Jum:08.00-17.00;Sabtu:08.00-14.00;Minggu:07.00-19.00"
    const parts = raw.split(";");
    const get = (label: string) => {
      const p = parts.find((x: string) => x.trim().startsWith(label));
      return p ? p.split(":").pop()?.trim() ?? "" : "";
    };
    return { monFri: get("Sen") || get("Senin"), sat: get("Sabtu"), sun: get("Minggu") };
  };

  const hours = parseHours(settings?.contactHours);

  const [form, setForm] = useState({
    contactPhone: settings?.contactPhone ?? settings?.storePhone ?? "",
    contactEmail: settings?.contactEmail ?? settings?.storeEmail ?? "",
    contactAddress: settings?.contactAddress ?? settings?.storeAddress ?? "",
    monFri: hours.monFri,
    sat: hours.sat,
    sun: hours.sun,
    contactMapEmbed: settings?.contactMapEmbed ?? "",
    ctaTitle: pick(settings?.ctaTitle, settings?.ctaTitleEn),
    ctaSubtitle: pick(settings?.ctaSubtitle, settings?.ctaSubtitleEn),
    ctaButton: pick(settings?.ctaButton, settings?.ctaButtonEn),
  });

  useEffect(() => {
    const h = parseHours(settings?.contactHours);
    setForm({
      contactPhone: settings?.contactPhone ?? settings?.storePhone ?? "",
      contactEmail: settings?.contactEmail ?? settings?.storeEmail ?? "",
      contactAddress: settings?.contactAddress ?? settings?.storeAddress ?? "",
      monFri: h.monFri,
      sat: h.sat,
      sun: h.sun,
      contactMapEmbed: settings?.contactMapEmbed ?? "",
      ctaTitle: pick(settings?.ctaTitle, settings?.ctaTitleEn),
      ctaSubtitle: pick(settings?.ctaSubtitle, settings?.ctaSubtitleEn),
      ctaButton: pick(settings?.ctaButton, settings?.ctaButtonEn),
    });
  }, [lang, settings]);

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const onLocalSave = () => {
    onSave({
      ...form,
      storePhone: form.contactPhone,
      contactWhatsApp: form.contactPhone,
      ctaWhatsApp: form.contactPhone,
      contactHours: JSON.stringify({ monFri: form.monFri, sat: form.sat, sun: form.sun }),
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-bold text-neutral-900">Informasi Kontak</h3>
        <p className="text-xs text-neutral-500 mt-0.5">Data yang tampil di halaman kontak publik.</p>
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-700 mb-1 block">Email</label>
        <input type="email" value={form.contactEmail} onChange={(e) => update("contactEmail", e.target.value)} placeholder="duocaesar@gmail.com" className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium" />
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-700 mb-1 block">Alamat</label>
        <textarea rows={2} value={form.contactAddress} onChange={(e) => update("contactAddress", e.target.value)} placeholder="Jl. Tanimbar No. 22, Kota Malang" className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700" />
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-700 mb-1 block">Nomor WhatsApp / Telepon</label>
        <div className="space-y-1">
          <input type="text" value={form.contactPhone} onChange={(e) => update("contactPhone", e.target.value)} placeholder="Contoh: 6281234567890" className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium" />
          <p className="text-[10px] text-slate-400">Gunakan format angka (misal: 62812...). Otomatis digunakan untuk semua link chat.</p>
        </div>
      </div>

      <div className="border-t border-slate-200 pt-4 space-y-3">
        <div className="text-sm font-bold text-slate-900">Jam Operasional</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Senin - Jumat</label>
            <input type="text" value={form.monFri} onChange={(e) => update("monFri", e.target.value)} placeholder="08.00 - 17.00 WIB" className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Sabtu</label>
            <input type="text" value={form.sat} onChange={(e) => update("sat", e.target.value)} placeholder="08.00 - 14.00 WIB" className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Minggu</label>
            <input type="text" value={form.sun} onChange={(e) => update("sun", e.target.value)} placeholder="07.00 - 19.00 WIB" className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium" />
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200 pt-4 space-y-3">
        <div className="text-sm font-bold text-slate-900">Peta (opsional)</div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Embed Peta (iframe src / URL)</label>
          <textarea rows={2} value={form.contactMapEmbed} onChange={(e) => update("contactMapEmbed", e.target.value)} placeholder="https://maps.google.com/..." className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-600 font-mono" />
        </div>
      </div>

      <div className="border-t border-slate-200 pt-4 space-y-3">
        <div className="text-sm font-bold text-slate-900">CTA Section</div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Judul CTA</label>
          <input type="text" value={form.ctaTitle} onChange={(e) => update("ctaTitle", e.target.value)} placeholder="Butuh Snack untuk Usaha Anda?" className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium" />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Deskripsi CTA</label>
          <textarea rows={2} value={form.ctaSubtitle} onChange={(e) => update("ctaSubtitle", e.target.value)} placeholder="Hubungi kami via WhatsApp..." className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700" />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Teks Tombol CTA</label>
          <input type="text" value={form.ctaButton} onChange={(e) => update("ctaButton", e.target.value)} placeholder="Hubungi Kami" className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-600 font-mono" />
        </div>
      </div>

      <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
        <button className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition" disabled={saving}>
          Batal
        </button>
        <button className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#1e293b] hover:bg-slate-800 rounded-lg shadow transition" onClick={onLocalSave} disabled={saving}>
          <Save className="w-4 h-4" />
          {saving ? "Menyimpan..." : "Simpan & Terapkan Perubahan"}
        </button>
      </div>
    </div>
  );
}