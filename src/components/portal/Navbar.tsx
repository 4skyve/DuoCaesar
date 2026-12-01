"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import PortalSearch from "./PortalSearch";

interface NavItem {
  id: string;
  label_id: string;
  label_en: string;
  href: string;
  order: number;
  isActive: boolean;
}

interface StoreSettings {
  storeName?: string | null;
  sloganEn?: string | null;
  logoUrl?: string | null;
  footerDescription?: string | null;
  footerDescriptionEn?: string | null;
  rights?: string | null;
  rightsEn?: string | null;
  showCatalogSearch?: boolean | null;
  showCatalogLanguage?: boolean | null;
}

export default function PortalNavbar({
  locale,
  settings,
  navItems,
}: {
  locale: string;
  settings?: StoreSettings | null;
  navItems?: NavItem[];
}) {
  const pathname = usePathname();

  const storeName = settings?.storeName || "Duo Caesar";
  const tagline = locale === "en" ? (settings?.sloganEn || "Complete Snacks, Friendly Prices") : "Snack Lengkap, Harga Bersahabat";
  const logoUrl = settings?.logoUrl || "/icons/kasir4.jpg";

  const defaultNavs: NavItem[] = [
    { id: "1", label_id: "Beranda", label_en: "Home", href: `/${locale}`, order: 1, isActive: true },
    { id: "2", label_id: "Produk", label_en: "Products", href: `/${locale}/katalog`, order: 2, isActive: true },
    { id: "3", label_id: "FAQ", label_en: "FAQ", href: `/${locale}/faq`, order: 3, isActive: true },
    { id: "4", label_id: "Tentang Kami", label_en: "About Us", href: `/${locale}/tentang-kami`, order: 4, isActive: true },
    { id: "5", label_id: "Kontak", label_en: "Contact", href: `/${locale}/kontak`, order: 5, isActive: true },
  ];

  const activeNavItems = navItems && navItems.length > 0 ? navItems : defaultNavs;

  const isActive = (href: string) => {
    // pastikan href mengandung locale jika rute lokal
    const targetHref = href.startsWith("/") ? href : `/${locale}/${href}`;
    if (targetHref === `/${locale}`) {
      return pathname === targetHref;
    }
    return pathname === targetHref || pathname.startsWith(`${targetHref}/`);
  };

  const switchLocaleHref = (next: string) => {
    const segments = pathname.split("/");
    if (segments.length > 1) {
      segments[1] = next;
      return segments.join("/");
    }
    return `/${next}`;
  };

  const locales = [
    { code: "id", label: "ID" },
    { code: "en", label: "EN" },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-neutral-100 bg-white">
      <div className="mx-auto flex h-[64px] max-w-[1280px] items-center gap-6 px-5 md:px-8">
        {/* Logo */}
        <Link href={`/${locale}`} className="flex shrink-0 items-center gap-2">
          <img
            src={logoUrl}
            alt="Logo"
            className="h-9 w-9 rounded-md object-cover"
          />

          <div className="leading-none">
            <div className="text-[17px] font-bold tracking-tight text-[#1F416B]">
              {storeName}
            </div>
            <div className="mt-1 text-[8px] font-medium text-neutral-500">
              {tagline}
            </div>
          </div>
        </Link>

        {/* Menu */}
        <nav className="hidden h-full flex-1 items-center justify-center gap-7 md:flex">
          {activeNavItems.map((item) => {
            const rawHref = item.href.startsWith("/") ? item.href : `/${item.href}`;
            const targetHref = rawHref.startsWith(`/${locale}`) ? rawHref : `/${locale}${rawHref === "/" ? "" : rawHref}`;
            const active = isActive(targetHref);
            const label = locale === "en" ? item.label_en : item.label_id;

            return (
              <Link
                key={item.id}
                href={targetHref}
                className={`relative flex h-full items-center text-xs font-semibold transition-colors ${
                  active
                    ? "text-[#1F416B]"
                    : "text-neutral-500 hover:text-[#1F416B]"
                }`}
              >
                {label}

                {active && (
                  <span className="absolute bottom-[21px] left-0 right-0 h-[2px] rounded-full bg-[#1F416B]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Search + bahasa */}
        <div className="ml-auto flex shrink-0 items-center gap-3">
          {settings?.showCatalogSearch !== false && <div className="group flex items-center justify-end">
            <div className="w-0 overflow-hidden opacity-0 transition-all duration-300 ease-out group-hover:w-[230px] group-hover:opacity-100 group-focus-within:w-[230px] group-focus-within:opacity-100">
              <div className="pr-2">
                <PortalSearch locale={locale} />
              </div>
            </div>

            <button
              type="button"
              aria-label="Search"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-neutral-500 transition hover:bg-neutral-100 hover:text-[#1F416B] group-hover:bg-neutral-100 group-hover:text-[#1F416B]"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="h-[18px] w-[18px]"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.2-3.2" />
              </svg>
            </button>
          </div>}

          {settings?.showCatalogLanguage !== false && <div className="flex items-center rounded-full bg-neutral-100 p-[3px]">
            {locales.map((l) => {
              const active = l.code === locale;

              return (
                <Link
                  key={l.code}
                  href={switchLocaleHref(l.code)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                    active
                      ? "bg-white text-[#1F416B] shadow-sm"
                      : "text-neutral-500 hover:text-[#1F416B]"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
          </div>}
        </div>
      </div>
    </header>
  );
}
