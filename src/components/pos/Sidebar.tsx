"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import type { Session } from "@/lib/auth";

export default function Sidebar({
  locale,
  role,
}: {
  locale: string;
  role: Session["role"];
}) {
  const t = useTranslations("nav");
  const tc = useTranslations("common");
  const pathname = usePathname();

  const adminMenuItems = [
    { section: "Main" },
    { key: "dashboard", labelKey: "dashboard", href: `/${locale}/dashboard`, icon: "/icons/dashboard.svg" },
    { key: "kasir", labelKey: "kasir", href: `/${locale}/kasir`, icon: "/icons/kasir.svg" },
    { section: "Inventori" },
    { key: "produk", labelKey: "produk", href: `/${locale}/produk`, icon: "/icons/produk.svg" },
    { key: "kategori", labelKey: "kategori", href: `/${locale}/kategori`, icon: "/icons/kategori.svg" },
    { section: "Pembelian" },
    { key: "pembelian", labelKey: "pembelian", href: `/${locale}/pembelian`, icon: "/icons/pembelian.svg" },
     { key: "supplier", labelKey: "supplier", href: `/${locale}/supplier`, icon: "/icons/pembelian.svg" },
    { key: "riwayat_pembelian", labelKey: "riwayatPembelian", href: `/${locale}/pembelian/riwayat`, icon: "/icons/riwayat-pembelian.svg" },
    { section: "Laporan & Lainnya" },
    { key: "riwayat", labelKey: "riwayat", href: `/${locale}/riwayat`, icon: "/icons/riwayat.svg" },
    { key: "laporan", labelKey: "laporan", href: `/${locale}/laporan`, icon: "/icons/laporan.svg" },
    { key: "pengguna", labelKey: "pengguna", href: `/${locale}/pengguna`, icon: "/icons/pengguna.svg" },
    { key: "pengaturan", labelKey: "pengaturan", href: `/${locale}/pengaturan`, icon: "/icons/pengaturan.svg" },
    { section: "WEBSITE & CMS" },
    { key: "cms_dashboard", labelKey: "dashboardCMS", href: `/${locale}/cms/dashboard`, icon: "/icons/dashboard.svg" },
    // { key: "cms_beranda", labelKey: "editorBeranda", href: `/${locale}/cms/beranda`, icon: "/icons/toko-online.svg" }, // commented out per user request
    { key: "cms_halaman_website", labelKey: "halamanWebsite", href: `/${locale}/cms/halaman-website`, icon: "/icons/toko-online.svg" },
    { key: "cms_media_library", labelKey: "mediaLibrary", href: `/${locale}/cms/media-library`, icon: "/icons/produk.svg" },
    { key: "cms_pengaturan_website", labelKey: "pengaturanWebsite", href: `/${locale}/cms/pengaturan-website`, icon: "/icons/pengaturan.svg" },
  ];

  const kasirMenuItems = [
    { section: "Main" },
    { key: "dashboard", labelKey: "dashboard", href: `/${locale}/dashboard`, icon: "/icons/dashboard.svg" },
    { key: "kasir", labelKey: "kasir", href: `/${locale}/kasir`, icon: "/icons/kasir.svg" },
    { section: "Inventori" },
    { key: "produk", labelKey: "produk", href: `/${locale}/produk`, icon: "/icons/produk.svg" },
    { key: "kategori", labelKey: "kategori", href: `/${locale}/kategori`, icon: "/icons/kategori.svg" },
    { section: "Laporan" },
    { key: "riwayat", labelKey: "riwayat", href: `/${locale}/riwayat`, icon: "/icons/riwayat.svg" },
  ];

  const menu = role === "admin" ? adminMenuItems : kasirMenuItems;

  const isActive = (item: any) => {
    if (item.key === "pembelian") return pathname === item.href;
    return pathname === item.href || (item.href !== `/${locale}/dashboard` && pathname.startsWith(`${item.href}/`));
  };

  return (
    <aside className="hidden md:flex w-60 shrink-0 border-r border-neutral-100 bg-white flex-col h-screen sticky top-0">
      <div className="px-5 py-5 border-b border-neutral-100">
        <div className="flex items-center gap-2.5">
          <img src="/icons/kasir4.jpg" alt="" className="h-9 w-9 shrink-0" />
          <div>
            <div className="font-bold text-primary-800 leading-tight text-[15px]">Cashier - </div>
            <div className="font-bold text-primary-800 leading-tight text-[15px] -mt-0.5">Duo Caesar</div>
            <div className="text-[11px] text-neutral-400 leading-tight mt-0.5">
              {tc("tagline")}
            </div>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {menu.map((item: any, idx: number) => {
          if (item.section) {
            return (
              <div key={idx} className="px-3 pt-3 pb-1 text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                {item.section}
              </div>
            );
          }
          const active = isActive(item);
          return (
            <Link
              key={item.key}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors duration-150 ${
                active
                  ? "bg-neutral-200 text-neutral-900 font-medium"
                  : "text-neutral-600 hover:bg-neutral-100"
              }`}
            >
              <img src={item.icon} alt="" className="h-5 w-5 shrink-0" />
              {t(item.labelKey)}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}