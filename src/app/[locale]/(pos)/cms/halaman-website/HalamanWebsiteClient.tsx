"use client";

import { useState, useEffect } from "react";
import { Upload, X, Image as ImageIcon, ExternalLink, Languages, Save, ChevronRight, MessagesSquare, Mail, Globe } from "lucide-react";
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
        isId ? settings.storePhone : settings.storePhoneEn,
        isId ? settings.storeEmail : settings.storeEmailEn,
        isId ? settings.storeAddress : settings.storeAddressEn,
        isId ? settings.catalogDescription : settings.sloganEn,
        settings.ctaWhatsApp,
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
            {tab === "faq" && <FAQEditor locale={locale} />}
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

function FAQEditor({ locale }: { locale: string }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-neutral-600">
        Kelola FAQ melalui halaman khusus.
      </p>
      <a
        href={`/${locale}/cms/faq`}
        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1F416B] hover:bg-[#183456] rounded-lg transition-colors"
      >
        <MessagesSquare className="w-4 h-4" />
        Buka Editor FAQ
      </a>
    </div>
  );
}

function KontakEditor({ settings, lang, onSave, saving }: { settings: any; lang: "id" | "en"; onSave: Function; saving: boolean }) {
  const pick = (idVal: any, enVal: any) => lang === "id" ? (idVal ?? enVal ?? "") : (enVal ?? idVal ?? "");
  const [form, setForm] = useState({
    storePhone: pick(settings?.storePhone, settings?.storePhoneEn),
    storeEmail: pick(settings?.storeEmail, settings?.storeEmailEn),
    storeAddress: pick(settings?.storeAddress, settings?.storeAddressEn),
    slogan: pick(settings?.catalogDescription, settings?.sloganEn),
    ctaWhatsApp: settings?.ctaWhatsApp ?? "",
    ctaTitle: pick(settings?.ctaTitle, settings?.ctaTitleEn),
    ctaSubtitle: pick(settings?.ctaSubtitle, settings?.ctaSubtitleEn),
    ctaButton: pick(settings?.ctaButton, settings?.ctaButtonEn),
  });

  useEffect(() => {
    setForm({
      storePhone: pick(settings?.storePhone, settings?.storePhoneEn),
      storeEmail: pick(settings?.storeEmail, settings?.storeEmailEn),
      storeAddress: pick(settings?.storeAddress, settings?.storeAddressEn),
      slogan: pick(settings?.catalogDescription, settings?.sloganEn),
      ctaWhatsApp: settings?.ctaWhatsApp ?? "",
      ctaTitle: pick(settings?.ctaTitle, settings?.ctaTitleEn),
      ctaSubtitle: pick(settings?.ctaSubtitle, settings?.ctaSubtitleEn),
      ctaButton: pick(settings?.ctaButton, settings?.ctaButtonEn),
    });
  }, [lang, settings]);

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  return (
    <div className="space-y-4">
      <div>
        <label className="text-xs font-semibold text-slate-700 mb-1 block">Nomor WhatsApp</label>
        <input type="text" value={form.storePhone} onChange={(e) => update("storePhone", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium" />
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-700 mb-1 block">Email</label>
        <input type="email" value={form.storeEmail} onChange={(e) => update("storeEmail", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium" />
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-700 mb-1 block">Alamat</label>
        <textarea rows={2} value={form.storeAddress} onChange={(e) => update("storeAddress", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700" />
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-700 mb-1 block">Slogan / Deskripsi Singkat</label>
        <textarea rows={2} value={form.slogan} onChange={(e) => update("slogan", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700" />
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-700 mb-1 block">Link WhatsApp</label>
        <input type="text" value={form.ctaWhatsApp} onChange={(e) => update("ctaWhatsApp", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-600 font-mono" />
      </div>

      <div className="border-t border-slate-200 pt-4 space-y-3">
        <div className="text-sm font-bold text-slate-900">CTA Section</div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Judul CTA</label>
          <input type="text" value={form.ctaTitle} onChange={(e) => update("ctaTitle", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 font-medium" />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Deskripsi CTA</label>
          <textarea rows={2} value={form.ctaSubtitle} onChange={(e) => update("ctaSubtitle", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-700" />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">Teks Tombol</label>
          <input type="text" value={form.ctaButton} onChange={(e) => update("ctaButton", e.target.value)} className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-600 font-mono" />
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