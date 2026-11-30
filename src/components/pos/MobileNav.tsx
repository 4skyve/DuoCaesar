"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import {
  Menu as MenuIcon,
  X,
  LayoutDashboard,
  ShoppingCart,
  Package,
  FolderOpen,
  Truck,
  Users,
  ReceiptText,
  History,
  BarChart3,
  Settings as SettingsIcon,
  LayoutGrid,
  Image,
  FileText,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";

type DirectItem = {
  type: "direct";
  key: string;
  labelKey: string;
  href: string;
  icon: LucideIcon;
};

type SubItem = {
  key: string;
  labelKey: string;
  href: string;
  icon: LucideIcon;
};

type AccordionItem = {
  type: "accordion";
  key: string;
  labelKey: string;
  icon: LucideIcon;
  subItems: SubItem[];
};

type SidebarEntry = DirectItem | AccordionItem;

export default function MobileNav({
  locale,
  role,
}: {
  locale: string;
  role: "admin" | "kasir";
}) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const adminMenu: SidebarEntry[] = [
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
    },
    {
      type: "accordion",
      key: "inventory",
      labelKey: "inventory",
      icon: Package,
      subItems: [
        {
          key: "produk",
          labelKey: "produk",
          href: `/${locale}/produk`,
          icon: Package,
        },
        {
          key: "kategori",
          labelKey: "kategori",
          href: `/${locale}/kategori`,
          icon: FolderOpen,
        },
      ],
    },
    {
      type: "accordion",
      key: "purchase",
      labelKey: "purchase",
      icon: Truck,
      subItems: [
        {
          key: "pembelian",
          labelKey: "pembelian",
          href: `/${locale}/pembelian`,
          icon: Truck,
        },
        {
          key: "supplier",
          labelKey: "supplier",
          href: `/${locale}/supplier`,
          icon: Users,
        },
        {
          key: "riwayatPembelian",
          labelKey: "riwayatPembelian",
          href: `/${locale}/pembelian/riwayat`,
          icon: ReceiptText,
        },
      ],
    },
    {
      type: "accordion",
      key: "reports",
      labelKey: "laporan",
      icon: BarChart3,
      subItems: [
        {
          key: "riwayat",
          labelKey: "riwayat",
          href: `/${locale}/riwayat`,
          icon: History,
        },
        {
          key: "laporan",
          labelKey: "laporan",
          href: `/${locale}/laporan`,
          icon: BarChart3,
        },
      ],
    },
    {
      type: "direct",
      key: "pengguna",
      labelKey: "pengguna",
      href: `/${locale}/pengguna`,
      icon: Users,
    },
    {
      type: "direct",
      key: "pengaturan",
      labelKey: "pengaturan",
      href: `/${locale}/pengaturan`,
      icon: SettingsIcon,
    },
    {
      type: "accordion",
      key: "cms",
      labelKey: "websiteCMS",
      icon: LayoutGrid,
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
          icon: FileText,
        },
        {
          key: "cms_media_library",
          labelKey: "mediaLibrary",
          href: `/${locale}/cms/media-library`,
          icon: Image,
        },
        {
          key: "cms_pengaturan_website",
          labelKey: "pengaturanWebsite",
          href: `/${locale}/cms/pengaturan-website`,
          icon: SettingsIcon,
        },
      ],
    },
  ];

  const kasirMenu: SidebarEntry[] = [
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
    },
    {
      type: "accordion",
      key: "inventory",
      labelKey: "inventory",
      icon: Package,
      subItems: [
        {
          key: "produk",
          labelKey: "produk",
          href: `/${locale}/produk`,
          icon: Package,
        },
        {
          key: "kategori",
          labelKey: "kategori",
          href: `/${locale}/kategori`,
          icon: FolderOpen,
        },
      ],
    },
    {
      type: "direct",
      key: "riwayat",
      labelKey: "riwayat",
      href: `/${locale}/riwayat`,
      icon: History,
    },
  ];

  const menu = role === "admin" ? adminMenu : kasirMenu;

  const isExactOrChild = (targetHref: string) => {
    if (targetHref === `/${locale}/dashboard`) {
      return pathname === targetHref;
    }
    if (targetHref === `/${locale}/pembelian`) {
      return pathname === targetHref;
    }
    return pathname === targetHref || pathname.startsWith(`${targetHref}/`);
  };

  const getActiveAccordionKey = () => {
    for (const entry of menu) {
      if (entry.type === "accordion") {
        const hasActiveSub = entry.subItems.some((sub) => isExactOrChild(sub.href));
        if (hasActiveSub) return entry.key;
      }
    }
    return null;
  };

  const [openAccordion, setOpenAccordion] = useState<string | null>(() => getActiveAccordionKey());

  useEffect(() => {
    const activeKey = getActiveAccordionKey();
    if (activeKey) {
      setOpenAccordion(activeKey);
    }
  }, [pathname]);

  const toggleAccordion = (key: string) => {
    setOpenAccordion((current) => (current === key ? null : key));
  };

  return (
    <div className="md:hidden">
      <button
        onClick={() => setOpen(true)}
        className="h-9 w-9 rounded-xl border border-neutral-200 flex items-center justify-center text-neutral-700 hover:bg-neutral-50 active:scale-95 transition-all duration-150"
        aria-label="Menu"
      >
        <MenuIcon className="w-5 h-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex animate-fade-in">
          <div className="w-72 bg-white h-full flex flex-col shadow-2xl animate-scale-in">
            <div className="px-5 py-5 border-b border-neutral-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img src="/icons/kasir4.jpg" alt="" className="h-6 w-6 rounded-lg" />
                <span className="font-bold text-primary-800">Duo Caesar</span>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="text-neutral-400 hover:text-neutral-700 p-1 rounded-lg hover:bg-neutral-100 transition-colors"
                aria-label="Tutup menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {menu.map((entry) => {
                if (entry.type === "direct") {
                  const active = isExactOrChild(entry.href);
                  const Icon = entry.icon;

                  return (
                    <Link
                      key={entry.key}
                      href={entry.href}
                      onClick={() => setOpen(false)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ${
                        active
                          ? "bg-neutral-100 text-neutral-900"
                          : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900"
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5 shrink-0" strokeWidth={1.8} />
                      <span>{t(entry.labelKey)}</span>
                    </Link>
                  );
                }

                const isOpen = openAccordion === entry.key;
                const isAnyChildActive = entry.subItems.some((sub) => isExactOrChild(sub.href));
                const ParentIcon = entry.icon;

                return (
                  <div key={entry.key} className="space-y-1">
                    <button
                      type="button"
                      onClick={() => toggleAccordion(entry.key)}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ${
                        isAnyChildActive
                          ? "text-neutral-900 font-semibold"
                          : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <ParentIcon className="h-4.5 w-4.5 shrink-0" strokeWidth={1.8} />
                        <span>{t(entry.labelKey)}</span>
                      </div>
                      <motion.div
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.2, ease: "easeInOut" }}
                        className="text-neutral-400"
                      >
                        <ChevronDown className="h-4 w-4" />
                      </motion.div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          key={`mobile-content-${entry.key}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: "easeInOut" }}
                          className="overflow-hidden"
                        >
                          <div className="pl-4 pr-1 py-0.5 space-y-1 border-l-2 border-neutral-100 ml-4">
                            {entry.subItems.map((sub) => {
                              const subActive = isExactOrChild(sub.href);
                              const SubIcon = sub.icon;

                              return (
                                <Link
                                  key={sub.key}
                                  href={sub.href}
                                  onClick={() => setOpen(false)}
                                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 ${
                                    subActive
                                      ? "bg-neutral-100 text-neutral-900 font-semibold"
                                      : "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-800"
                                  }`}
                                >
                                  <SubIcon className="h-4 w-4 shrink-0 opacity-80" strokeWidth={1.8} />
                                  <span>{t(sub.labelKey)}</span>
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
            </nav>
          </div>
          <div className="flex-1 bg-black/40 backdrop-blur-xs" onClick={() => setOpen(false)} />
        </div>
      )}
    </div>
  );
}
