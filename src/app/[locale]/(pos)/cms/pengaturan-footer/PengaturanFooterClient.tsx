"use client";
import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Loader2, PlusCircle, Save, Trash2 } from "lucide-react";

type FooterSettings = Record<string, string>;
type CrmItem = {
  id: string;
  label_id?: string;
  label_en?: string;
  href?: string;
  platform?: string;
  url?: string;
  icon?: string;
  title_id?: string;
  title_en?: string;
  slug?: string;
  order: number;
  isActive: boolean;
};

const settingsFields = [
  ["footerBrand", "Nama brand footer", 1],
  ["footerSubtitle", 'Subjudul ("Quality Wholesale Snack Center")', 1],
  ["footerDescription", "Deskripsi singkat footer (ID)", 4],
  ["footerDescriptionEn", "Footer description (EN)", 4],
  ["contactAddress", "Alamat", 4],
  ["contactPhone", "Nomor telepon", 1],
  ["contactEmail", "Email", 1],
  ["contactWhatsApp", "Nomor WhatsApp", 1],
  ["contactHours", "Jam operasional", 2],
  ["contactMapEmbed", "Google Maps embed URL", 1],
  ["rights", "Teks copyright (ID)", 1],
  ["rightsEn", "Copyright text (EN)", 1],
] as const;

function Section({ title, description, action, children }: any) {
  return (
    <section className="rounded-xl border bg-white p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold">{title}</h2>
          <p className="text-xs text-neutral-500">{description}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export default function PengaturanFooterClient() {
  const t = useTranslations("cms.footer");
  const [settings, setSettings] = useState<FooterSettings>({});
  const [navItems, setNavItems] = useState<CrmItem[]>([]);
  const [socials, setSocials] = useState<CrmItem[]>([]);
  const [legals, setLegals] = useState<CrmItem[]>([]);
  const [productLimit, setProductLimit] = useState(4);
  const [viewAll, setViewAll] = useState({ id: "Lihat Semua Produk", en: "View All Products" });
  const [preview, setPreview] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/cms/footer").then((r) => r.json()),
      fetch("/api/cms/footer/navigation").then((r) => r.json()),
      fetch("/api/cms/footer/social").then((r) => r.json()),
      fetch("/api/cms/footer/legal").then((r) => r.json()),
    ]).then(([settingsData, navigation, social, legal]) => {
      setSettings(settingsData || {});
      setNavItems(navigation || []);
      setSocials(social || []);
      setLegals(legal || []);
      if (settingsData?.footerProductLimit) setProductLimit(Number(settingsData.footerProductLimit));
      if (settingsData?.footerViewAllId) setViewAll({ id: settingsData.footerViewAllId, en: settingsData.footerViewAllEn || "View All Products" });
    }).finally(() => setLoading(false));
  }, []);

  async function request(method: string, url: string, body?: unknown) {
    const response = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!response.ok) throw new Error(`Permintaan ${method} gagal: ${response.status}`);
    return response.json();
  }

  function showSuccess(message: string) { setToast(message); window.setTimeout(() => setToast(""), 3000); }

  async function save() {
    setSaving(true);
    try {
      await request("PUT", "/api/cms/footer", {
        ...settings,
        footerProductLimit: productLimit,
        footerViewAllId: viewAll.id,
        footerViewAllEn: viewAll.en,
      });
      showSuccess("Pengaturan footer berhasil disimpan.");
      setPreview(false);
    } catch (error: any) {
      showSuccess(error.message || "Gagal menyimpan pengaturan footer.");
    } finally {
      setSaving(false);
    }
  }

  async function mutate(kind: "nav" | "social" | "legal", method: "POST" | "PUT", item: CrmItem) {
    const endpoint = "/api/cms/footer/" + kind;
    try {
      if (method === "POST") {
        await request("POST", endpoint, item);
        showSuccess("Item ditambahkan. Simpan ulang daftar untuk memuat ulang.");
      } else {
        await request("PUT", endpoint, item);
        showSuccess("Item diperbarui.");
      }
      const items = await request("GET", endpoint);
      if (kind === "nav") setNavItems(items);
      if (kind === "social") setSocials(items);
      if (kind === "legal") setLegals(items);
    } catch (error: any) {
      showSuccess(error.message || "Gagal menyimpan item footer.");
    }
  }

  async function remove(kind: "nav" | "social" | "legal", id: string) {
    try {
      await request("DELETE", `/api/cms/footer/${kind}?id=${encodeURIComponent(id)}`);
      const items = await request("GET", `/api/cms/footer/${kind}`);
      if (kind === "nav") setNavItems(items);
      if (kind === "social") setSocials(items);
      if (kind === "legal") setLegals(items);
      showSuccess("Item dihapus.");
    } catch (error: any) {
      showSuccess(error.message || "Gagal menghapus item.");
    }
  }

  const previewNav = useMemo(() => navItems.filter((i) => i.isActive).sort((a, b) => a.order - b.order), [navItems]);
  const previewSocials = useMemo(() => socials.filter((i) => i.isActive).sort((a, b) => a.order - b.order), [socials]);
  const previewLegals = useMemo(() => legals.filter((i) => i.isActive).sort((a, b) => a.order - b.order), [legals]);

  if (loading) return <div className="flex min-h-[360px] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold">{t("title")}</h1>
          <p className="text-sm text-neutral-500">{t("subtitle")}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setPreview(!preview)} className="rounded-lg border px-3 py-2 text-sm font-semibold">{preview ? t("closePreview") : t("previewToggle")}</button>
          <button onClick={save} disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{t("save")}</button>
        </div>
      </div>
      {toast && <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{toast}</div>}

      {preview && (
        <Section title="Pratinjau Footer" description="Tampilan footer publik berdasarkan form saat ini, sebelum data disimpan permanen.">
          <div className="rounded-xl bg-[#1F416B] p-5 text-white">
            <div className="grid gap-6 md:grid-cols-4">
              <div><h3 className="font-bold">{settings.footerBrand || "Duo Caesar"}</h3><p className="text-xs text-[#F4C9B8]">{settings.footerSubtitle || "Quality Wholesale Snack Center"}</p><p className="mt-3 text-xs text-white/70">{settings.footerDescription || "Deskripsi footer"}</p></div>
              <div><h4 className="mb-2 text-xs font-bold uppercase">Navigasi</h4><div>{previewNav.map((i) => <p key={i.id} className="text-sm">{i.label_id || i.label_en}</p>)}</div></div>
              <div><h4 className="mb-2 text-xs font-bold uppercase">Produk</h4><p className="text-sm">{productLimit} produk</p><p className="text-sm text-[#F4C9B8]">{viewAll.id} / {viewAll.en}</p></div>
              <div><h4 className="mb-2 text-xs font-bold uppercase">Kontak</h4><p>{settings.contactAddress}</p><p>{settings.contactPhone}</p><p>{settings.contactEmail}</p><p>{settings.contactWhatsApp}</p><p>{settings.contactHours}</p>{settings.contactMapEmbed ? <p className="text-xs">Maps embed aktif</p> : null}</div>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4 text-xs">
              <p>© {new Date().getFullYear()} {settings.footerBrand || "Duo Caesar"} — {settings.rights} / {settings.rightsEn}</p>
              <div className="flex gap-3">
                {previewSocials.map((s) => <a key={s.id} href={s.url} className="text-white/70">{s.platform}</a>)}
                {previewLegals.map((l) => <a key={l.id} href={l.slug} className="text-white/70">{l.title_id} / {l.title_en}</a>)}
              </div>
            </div>
          </div>
        </Section>
      )}

      <Section title="Brand & Deskripsi" description="Teks bilingual yang tampil di footer publik.">
        <div className="grid gap-3 md:grid-cols-2">
          {settingsFields.filter(([key]) => !key.includes("contact") && key !== "rights" && key !== "rightsEn").map(([key, label, rows]) => (
            <label key={key} className="text-sm font-semibold">
              {label}
              <textarea value={settings[key] || ""} rows={rows} onChange={(e) => setSettings({ ...settings, [key]: e.target.value })} className="mt-1 w-full rounded-lg border p-2 font-normal" />
            </label>
          ))}
        </div>
      </Section>

      <Section title="Menu Navigasi Footer" description="CRUD + urutan + status aktif. Struktur sama dengan navbar.">
        <div className="space-y-2">
          {navItems.map((item, index) => (
            <div key={item.id} className="grid gap-2 rounded-lg border p-3 md:grid-cols-[1fr_1fr_1fr_60px_90px_36px]">
              <input value={item.label_id || ""} onChange={(e) => setNavItems(navItems.map((x) => x.id === item.id ? { ...x, label_id: e.target.value } : x))} placeholder="label_id" className="rounded border p-2 text-sm" />
              <input value={item.label_en || ""} onChange={(e) => setNavItems(navItems.map((x) => x.id === item.id ? { ...x, label_en: e.target.value } : x))} placeholder="label_en" className="rounded border p-2 text-sm" />
              <input value={item.href || ""} onChange={(e) => setNavItems(navItems.map((x) => x.id === item.id ? { ...x, href: e.target.value } : x))} placeholder="url" className="rounded border p-2 text-sm" />
              <input type="number" value={item.order} onChange={(e) => setNavItems(navItems.map((x) => x.id === item.id ? { ...x, order: Number(e.target.value) } : x))} className="rounded border p-2 text-sm" />
              <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={item.isActive} onChange={(e) => setNavItems(navItems.map((x) => x.id === item.id ? { ...x, isActive: e.target.checked } : x))} />aktif</label>
              <button onClick={() => mutate("nav", "PUT", { ...item, order: index + 1 })} className="rounded bg-neutral-100 px-2 py-1 text-xs">Simpan</button>
              <button onClick={() => remove("nav", item.id)} className="text-red-500"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
          <button onClick={() => mutate("nav", "POST", { id: `fnav-${Date.now()}`, label_id: "Home", label_en: "Home", href: "/", order: navItems.length + 1, isActive: true })} className="inline-flex gap-2 rounded-lg border border-dashed p-2 text-sm"><PlusCircle />Tambah</button>
        </div>
      </Section>

      <Section title="Our Products" description="Jumlah item otomatis dari data produk dan teks View All.">
        <div className="grid gap-3 md:grid-cols-3">
          <label className="text-sm">Jumlah item <input type="number" min={1} max={12} value={productLimit} onChange={(e) => setProductLimit(Number(e.target.value))} className="mt-1 w-full rounded border p-2" /></label>
          <label className="text-sm">View All (ID) <input value={viewAll.id} onChange={(e) => setViewAll({ ...viewAll, id: e.target.value })} className="mt-1 w-full rounded border p-2" /></label>
          <label className="text-sm">View All (EN) <input value={viewAll.en} onChange={(e) => setViewAll({ ...viewAll, en: e.target.value })} className="mt-1 w-full rounded border p-2" /></label>
        </div>
      </Section>

      <Section title="Kontak" description="Alamat, telepon, email, WhatsApp, jam operasional, dan Google Maps embed.">
        <div className="grid gap-3 md:grid-cols-2">
          {settingsFields.filter(([key]) => key.startsWith("contact")).map(([key, label, rows]) => (
            <label key={key} className="text-sm font-semibold">{label}<textarea value={settings[key] || ""} rows={rows} onChange={(e) => setSettings({ ...settings, [key]: e.target.value })} className="mt-1 w-full rounded-lg border p-2 font-normal" /></label>
          ))}
        </div>
      </Section>

      <Section title="Sosial Media" description="CRUD platform, URL, ikon, urutan, status aktif.">
        <div className="space-y-2">
          {socials.map((item, index) => (
            <div key={item.id} className="grid gap-2 rounded-lg border p-3 md:grid-cols-[120px_1fr_120px_60px_90px_36px]">
              <input value={item.platform || ""} onChange={(e) => setSocials(socials.map((x) => x.id === item.id ? { ...x, platform: e.target.value } : x))} placeholder="platform" className="rounded border p-2 text-sm" />
              <input value={item.url || ""} onChange={(e) => setSocials(socials.map((x) => x.id === item.id ? { ...x, url: e.target.value } : x))} placeholder="url" className="rounded border p-2 text-sm" />
              <input value={item.icon || ""} onChange={(e) => setSocials(socials.map((x) => x.id === item.id ? { ...x, icon: e.target.value } : x))} placeholder="ikon" className="rounded border p-2 text-sm" />
              <input type="number" value={item.order} onChange={(e) => setSocials(socials.map((x) => x.id === item.id ? { ...x, order: Number(e.target.value) } : x))} className="rounded border p-2 text-sm" />
              <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={item.isActive} onChange={(e) => setSocials(socials.map((x) => x.id === item.id ? { ...x, isActive: e.target.checked } : x))} />aktif</label>
              <button onClick={() => mutate("social", "PUT", { ...item, order: index + 1 })} className="rounded bg-neutral-100 px-2 py-1 text-xs">Simpan</button>
              <button onClick={() => remove("social", item.id)} className="text-red-500"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
          <button onClick={() => mutate("social", "POST", { id: `sm-${Date.now()}`, platform: "Instagram", url: "https://instagram.com/duocaesar", icon: "instagram", order: socials.length + 1, isActive: true })} className="inline-flex gap-2 rounded-lg border border-dashed p-2 text-sm"><PlusCircle />Tambah Sosial Media</button>
        </div>
      </Section>

      <Section title="Legal & Copyright" description="Judul dan URL/slug link legal, plus copyright bilingual.">
        <div className="space-y-2">
          {legals.map((item) => (
            <div key={item.id} className="grid gap-2 rounded-lg border p-3 md:grid-cols-[1fr_1fr_1fr_60px_90px_36px]">
              <input value={item.title_id || ""} onChange={(e) => setLegals(legals.map((x) => x.id === item.id ? { ...x, title_id: e.target.value } : x))} placeholder="judul ID" className="rounded border p-2 text-sm" />
              <input value={item.title_en || ""} onChange={(e) => setLegals(legals.map((x) => x.id === item.id ? { ...x, title_en: e.target.value } : x))} placeholder="judul EN" className="rounded border p-2 text-sm" />
              <input value={item.slug || ""} onChange={(e) => setLegals(legals.map((x) => x.id === item.id ? { ...x, slug: e.target.value } : x))} placeholder="url/slug" className="rounded border p-2 text-sm" />
              <input type="number" value={item.order} onChange={(e) => setLegals(legals.map((x) => x.id === item.id ? { ...x, order: Number(e.target.value) } : x))} className="rounded border p-2 text-sm" />
              <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={item.isActive} onChange={(e) => setLegals(legals.map((x) => x.id === item.id ? { ...x, isActive: e.target.checked } : x))} />aktif</label>
              <button onClick={() => mutate("legal", "PUT", item)} className="rounded bg-neutral-100 px-2 py-1 text-xs">Simpan</button>
              <button onClick={() => remove("legal", item.id)} className="text-red-500"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
          <button onClick={() => mutate("legal", "POST", { id: `lg-${Date.now()}`, title_id: "Privacy Policy", title_en: "Privacy Policy", slug: "/kebijakan-privasi", order: legals.length + 1, isActive: true })} className="inline-flex gap-2 rounded-lg border border-dashed p-2 text-sm"><PlusCircle />Tambah Link Legal</button>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="text-sm font-semibold">Teks copyright ID<input value={settings.rights || ""} onChange={(e) => setSettings({ ...settings, rights: e.target.value })} className="mt-1 w-full rounded-lg border p-2 font-normal" /></label>
          <label className="text-sm font-semibold">Teks copyright EN<input value={settings.rightsEn || ""} onChange={(e) => setSettings({ ...settings, rightsEn: e.target.value })} className="mt-1 w-full rounded-lg border p-2 font-normal" /></label>
        </div>
      </Section>
    </div>
  );
}
