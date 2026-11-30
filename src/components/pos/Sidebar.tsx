"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import type { Session } from "@/lib/auth";
import {
  LayoutDashboard,
  ShoppingCart,
  Box,
  FileText,
  BarChart2,
  Settings as SettingsIcon,
  ChevronDown,
  Package,
  FolderOpen,
  ClipboardList,
  Users,
  ReceiptText,
  History,
  Image,
  Truck,
  User,
  LayoutGrid,
  Images,
  Globe,
  Receipt,
  BarChart3,
  ShoppingBag,
  Layers,
  type LucideIcon,
} from "lucide-react";

type DirectItem = {
  type: "direct";
  key: string;
  labelKey: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
  badgeType?: "active-pill";
};

type SubItem = {
  key: string;
  labelKey: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
};

type AccordionItem = {
  type: "accordion";
  key: string;
  labelKey: string;
  icon: LucideIcon;
  countBadge?: string;
  subItems: SubItem[];
};

type SidebarEntry = DirectItem | AccordionItem;

type Section = {
  key: string;
  labelKey: string;
  items: SidebarEntry[];
};

export default function Sidebar({
  locale,
  role,
  logoUrl,
  categoryCount,
  productCount,
  supplierCount,
}: {
  locale: string;
  role: Session["role"];
  logoUrl?: string | null;
  categoryCount: number;
  productCount: number;
  supplierCount: number;
}) {
  const t = useTranslations("nav");
  const tc = useTranslations("common");
  const pathname = usePathname();
  const logo = logoUrl || "/icons/kasir4.jpg";

  const adminSections: Section[] = [
    {
      key: "main",
      labelKey: "sectionMain",
      items: [
        {
          type: "direct",
          key: "dashboard",
          labelKey: "dashboard",
          href: `/${locale}/dashboard`,
          icon: LayoutDashboard,
        },
        {
          type: "direct",
          key: "kasir",
          labelKey: "kasir",
          href: `/${locale}/kasir`,
          icon: ShoppingCart,
          badge: "Active",
          badgeType: "active-pill",
        },
      ],
    },
    {
      key: "inventori",
      labelKey: "sectionInventori",
      items: [
        {
          type: "accordion",
          key: "inventory",
          labelKey: "inventory",
          icon: Box,
          countBadge: productCount >= 1000 ? `${(productCount / 1000).toFixed(1)}k` : String(productCount),
          subItems: [
            {
              key: "produk",
              labelKey: "produk",
              href: `/${locale}/produk`,
              icon: Package,
              badge: String(productCount),
            },
            {
              key: "kategori",
              labelKey: "kategori",
              href: `/${locale}/kategori`,
              icon: FolderOpen,
              badge: String(categoryCount),
            },
          ],
        },
      ],
    },
    {
      key: "pembelian",
      labelKey: "sectionPembelian",
      items: [
        {
          type: "accordion",
          key: "purchase",
          labelKey: "purchaseSupplier",
          icon: ShoppingBag,
          subItems: [
            {
              key: "pembelian",
              labelKey: "purchaseOrder",
              href: `/${locale}/pembelian`,
              icon: ClipboardList,
            },
            {
              key: "supplier",
              labelKey: "supplierDirectory",
              href: `/${locale}/supplier`,
              icon: Truck,
              badge: String(supplierCount),
            },
            {
              key: "riwayatPembelian",
              labelKey: "purchaseHistory",
              href: `/${locale}/pembelian/riwayat`,
              icon: History,
            },
          ],
        },
      ],
    },
    {
      key: "laporan",
      labelKey: "sectionLaporan",
      items: [
        {
          type: "accordion",
          key: "reports",
          labelKey: "laporanPenjualan",
          icon: BarChart2,
          subItems: [
            {
              key: "riwayat",
              labelKey: "riwayat",
              href: `/${locale}/riwayat`,
              icon: Receipt,
            },
            {
              key: "laporan",
              labelKey: "laporan",
              href: `/${locale}/laporan`,
              icon: BarChart3,
            },
          ],
        },
      ],
    },
    {
      key: "websiteCMS",
      labelKey: "sectionWebsiteCMS",
      items: [
        {
          type: "accordion",
          key: "cms",
          labelKey: "pengaturanSistem",
          icon: Layers,
          subItems: [
            {
              key: "cms_dashboard",
              labelKey: "dashboardCMS",
              href: `/${locale}/cms/dashboard`,
              icon: LayoutDashboard,
            },
            {
              key: "cms_halaman_website",
              labelKey: "halamanWebsite",
              href: `/${locale}/cms/halaman-website`,
              icon: Globe,
            },
            {
              key: "cms_media_library",
              labelKey: "mediaLibrary",
              href: `/${locale}/cms/media-library`,
              icon: Images,
            },
            {
              key: "cms_pengaturan_website",
              labelKey: "pengaturanWebsite",
              href: `/${locale}/cms/pengaturan-website`,
              icon: SettingsIcon,
            },
          ],
        },
      ],
    },
    {
      key: "pengaturan_akun",
      labelKey: "sectionPengaturanAkun",
      items: [
        {
          type: "direct",
          key: "pengguna",
          labelKey: "pengguna",
          href: `/${locale}/pengguna`,
          icon: User,
        },
        {
          type: "direct",
          key: "pengaturan",
          labelKey: "pengaturan",
          href: `/${locale}/pengaturan`,
          icon: SettingsIcon,
        },
      ],
    },
  ];

  const kasirSections: Section[] = [
    {
      key: "main",
      labelKey: "sectionMain",
      items: [
        {
          type: "direct",
          key: "dashboard",
          labelKey: "dashboard",
          href: `/${locale}/dashboard`,
          icon: LayoutDashboard,
        },
        {
          type: "direct",
          key: "kasir",
          labelKey: "kasir",
          href: `/${locale}/kasir`,
          icon: ShoppingCart,
          badge: "Active",
          badgeType: "active-pill",
        },
      ],
    },
    {
      key: "inventori",
      labelKey: "sectionInventori",
      items: [
        {
          type: "accordion",
          key: "inventory",
          labelKey: "inventory",
          icon: Box,
          countBadge: productCount >= 1000 ? `${(productCount / 1000).toFixed(1)}k` : String(productCount),
          subItems: [
            {
              key: "produk",
              labelKey: "produk",
              href: `/${locale}/produk`,
              icon: Box,
              badge: String(productCount),
            },
            {
              key: "kategori",
              labelKey: "kategori",
              href: `/${locale}/kategori`,
              icon: Box,
              badge: String(categoryCount),
            },
          ],
        },
      ],
    },
    {
      key: "laporan",
      labelKey: "sectionLaporan",
      items: [
        {
          type: "direct",
          key: "riwayat",
          labelKey: "riwayat",
          href: `/${locale}/riwayat`,
          icon: Receipt,
        },
      ],
    },
  ];

  const sections = role === "admin" ? adminSections : kasirSections;

  const isExactOrChild = (targetHref: string) => {
    if (targetHref === `/${locale}/dashboard`) {
      return pathname === targetHref;
    }
    if (targetHref === `/${locale}/pembelian`) {
      return pathname === targetHref;
    }
    return pathname === targetHref || pathname.startsWith(`${targetHref}/`);
  };

  const getInitialOpenAccordions = () => {
    const openKeys: string[] = [];
    for (const section of sections) {
      for (const entry of section.items) {
        if (entry.type === "accordion") {
          const hasActiveSub = entry.subItems.some((sub) => isExactOrChild(sub.href));
          if (hasActiveSub) openKeys.push(entry.key);
        }
      }
    }
    // Jika tidak ada subitem aktif (misal di Dashboard / Kasir), buka inventory saja sebagai default
    if (openKeys.length === 0) {
      openKeys.push("inventory");
    }
    return openKeys;
  };

  const [openAccordions, setOpenAccordions] = useState<string[]>(() => getInitialOpenAccordions());

  useEffect(() => {
    const openKeys = getInitialOpenAccordions();
    setOpenAccordions(openKeys);
  }, [pathname]);

  const toggleAccordion = (key: string) => {
    setOpenAccordions((current) =>
      current.includes(key) ? current.filter((k) => k !== key) : [...current, key]
    );
  };

  const isAccordionOpen = (key: string) => openAccordions.includes(key);

  return (
    <aside className="hidden md:flex w-64 shrink-0 border-r border-slate-100 bg-white flex-col h-screen sticky top-0 font-sans select-none">
      {/* Brand Logo Header */}
      <div className="px-5 py-5 border-b border-neutral-100">
        <div className="flex items-center gap-2.5">
          <img src="/icons/kasir4.jpg" alt="" className="h-9 w-9 shrink-0 rounded-lg" />
          <div>
            <div className="font-bold text-primary-800 leading-tight text-[15px]">Cashier - </div>
            <div className="font-bold text-primary-800 leading-tight text-[15px] -mt-0.5">Duo Caesar</div>
            <div className="text-[11px] text-neutral-400 leading-tight mt-0.5">
              {tc("tagline")}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 px-3.5 py-3 space-y-4 overflow-y-auto">
        {sections.map((section) => (
          <div key={section.key} className="space-y-1">
            <div className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400/90">
              {t(section.labelKey)}
            </div>

            {section.items.map((entry) => {
              if (entry.type === "direct") {
                const active = isExactOrChild(entry.href);
                const Icon = entry.icon;

                return (
                  <Link
                    key={entry.key}
                    href={entry.href}
                    className={`group flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-150 ${
                      active
                        ? "bg-[#edf2f7] text-slate-900 font-semibold"
                        : "text-slate-700 font-medium hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <Icon
                      className={`h-4.5 w-4.5 shrink-0 ${
                        active ? "text-slate-800" : "text-slate-600 group-hover:text-slate-800"
                      }`}
                      strokeWidth={1.9}
                    />
                    <span className="text-[13.5px]">{t(entry.labelKey)}</span>

                    {/* Active pill badge */}
                    {entry.badge && entry.badgeType === "active-pill" && (
                      <span className="ml-auto px-2 py-0.5 text-[10px] font-medium rounded-md bg-emerald-50 text-emerald-600 border border-emerald-200/80 leading-none">
                        {entry.badge}
                      </span>
                    )}

                    {/* Blue dot indicator for active state if no badge */}
                    {active && !entry.badge && (
                      <span className="ml-auto w-2 h-2 rounded-full bg-[#1e40af]" />
                    )}
                  </Link>
                );
              }

              const isOpen = isAccordionOpen(entry.key);
              const isAnyChildActive = entry.subItems.some((sub) => isExactOrChild(sub.href));
              const ParentIcon = entry.icon;

              return (
                <div key={entry.key} className="space-y-0.5">
                  <button
                    type="button"
                    onClick={() => toggleAccordion(entry.key)}
                    className={`w-full group flex items-center justify-between px-3 py-2 rounded-xl transition-colors duration-150 ${
                      isAnyChildActive
                        ? "text-slate-900 font-semibold"
                        : "text-slate-800 font-semibold hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <ParentIcon
                        className="h-4.5 w-4.5 shrink-0 text-slate-600 group-hover:text-slate-800"
                        strokeWidth={1.9}
                      />
                      <span className="text-[13.5px] font-semibold truncate text-slate-800">
                        {t(entry.labelKey)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 ml-2">
                      {entry.countBadge && (
                        <span className="px-1.5 py-0.5 text-[10.5px] font-medium text-slate-500 bg-slate-100 rounded leading-none">
                          {entry.countBadge}
                        </span>
                      )}
                      <motion.div
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.2, ease: "easeInOut" }}
                        className="text-slate-400"
                      >
                        <ChevronDown className="h-3.5 w-3.5" strokeWidth={2} />
                      </motion.div>
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key={`content-${entry.key}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <div className="pl-6 pr-2 py-1 space-y-1">
                          {entry.subItems.map((sub) => {
                            const subActive = isExactOrChild(sub.href);
                            const SubIcon = sub.icon;

                            return (
                              <Link
                                key={sub.key}
                                href={sub.href}
                                className={`group flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[13px] transition-colors duration-150 ${
                                  subActive
                                    ? "text-slate-900 font-semibold bg-slate-100/70"
                                    : "text-slate-600 font-normal hover:text-slate-900 hover:bg-slate-50"
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <SubIcon
                                    className={`h-4 w-4 shrink-0 transition-opacity ${
                                      subActive
                                        ? "text-slate-800 opacity-100"
                                        : "text-slate-500 opacity-70 group-hover:opacity-100"
                                    }`}
                                    strokeWidth={1.8}
                                  />
                                  <span className="truncate">{t(sub.labelKey)}</span>
                                </div>
                                {sub.badge && (
                                  <span className="text-[11.5px] text-slate-400 font-normal ml-2 shrink-0">
                                    {sub.badge}
                                  </span>
                                )}
                              </Link>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        ))}
      </nav>
    </aside>
  );
}
