"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import PortalSearch from "./PortalSearch";

export default function PortalNavbar({
  locale,
}: {
  locale: string;
}) {
  const pathname = usePathname();
  const t = useTranslations("portalNav");

  const links = [
    { href: `/${locale}`, label: t("home") },
    { href: `/${locale}/katalog`, label: t("products") },
    { href: `/${locale}/faq`, label: "FAQ" },
    { href: `/${locale}/tentang-kami`, label: t("about") },
    { href: `/${locale}/kontak`, label: t("contact") },
  ];

  const isActive = (href: string) => {
    if (href === `/${locale}`) {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  // tukar segmen locale di URL sekarang: /id/katalog -> /en/katalog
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
            src="/icons/kasir4.jpg"
            alt="Logo"
            className="h-9 w-9 rounded-md object-cover"
          />

          <div className="leading-none">
            <div className="text-[17px] font-bold tracking-tight text-[#1F416B]">
              Duo Caesar
            </div>
            <div className="mt-1 text-[8px] font-medium text-neutral-500">
              Snack Lengkap, Harga Bersahabat
            </div>
          </div>
        </Link>

        {/* Menu */}
        <nav className="hidden h-full flex-1 items-center justify-center gap-7 md:flex">
          {links.map((link) => {
            const active = isActive(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative flex h-full items-center text-xs font-semibold transition-colors ${
                  active
                    ? "text-[#1F416B]"
                    : "text-neutral-500 hover:text-[#1F416B]"
                }`}
              >
                {link.label}

                {active && (
                  <span className="absolute bottom-[21px] left-0 right-0 h-[2px] rounded-full bg-[#1F416B]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Search + bahasa */}
        <div className="ml-auto flex shrink-0 items-center gap-3">
          <div className="group flex items-center justify-end">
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
          </div>

          <div className="flex items-center rounded-full bg-neutral-100 p-[3px]">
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
          </div>
        </div>
      </div>
    </header>
  );
}