import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { AnimateOnScroll } from "@/components/animate-on-scroll";
import { Mail } from "lucide-react";

type FooterStoreSetting = {
  footerMiniDescription?: string | null;
  footerProduct1Label?: string | null;
  footerProduct1Url?: string | null;
  footerProduct2Label?: string | null;
  footerProduct2Url?: string | null;
  footerProduct3Label?: string | null;
  footerProduct3Url?: string | null;
  footerProduct4Label?: string | null;
  footerProduct4Url?: string | null;
  footerSubtitle?: string | null;
  footerDescription?: string | null;
  footerDescriptionEn?: string | null;
  footerBrand?: string | null;
  rights?: string | null;
  rightsEn?: string | null;
  contactAddress?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  contactWhatsApp?: string | null;
  contactHours?: string | null;
  contactMapEmbed?: string | null;
  footerProductLimit?: number | null;
  footerViewAllId?: string | null;
  footerViewAllEn?: string | null;
  storeName: string;
  storeAddress?: string | null;
  storePhone?: string | null;
  storeEmail?: string | null;
};

export default async function PortalFooter({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "portalFooter" });
  const tNav = await getTranslations({ locale, namespace: "portalNav" });

  const setting = await prisma.storeSetting.findFirst();
  const [footerNavItems, socialMedia, legalLinks, products] = await Promise.all([
    prisma.footerNavigationItem.findMany({ where: { isActive: true }, orderBy: { order: "asc" } }),
    prisma.socialMedia.findMany({ where: { isActive: true }, orderBy: { order: "asc" } }),
    prisma.legalLink.findMany({ where: { isActive: true }, orderBy: { order: "asc" } }),
    prisma.product.findMany({ where: { status: "active" }, take: 4 }),
  ]);

  const footerSetting = setting as FooterStoreSetting;
  const storeName = footerSetting.footerBrand ?? footerSetting.storeName ?? "Duo Caesar";
  const footerDescription = locale === "en" ? (footerSetting?.footerDescriptionEn ?? t("description")) : (footerSetting?.footerDescription ?? t("description"));
  const viewAllLabel = locale === "en" ? footerSetting?.footerViewAllEn ?? "View All Products" : footerSetting?.footerViewAllId ?? "Lihat Semua Produk";
  const address = footerSetting?.contactAddress ?? footerSetting?.storeAddress;
  const phone = footerSetting?.contactPhone ?? footerSetting?.storePhone;
  const email = footerSetting?.contactEmail ?? footerSetting?.storeEmail;
  const whatsapp = footerSetting?.contactWhatsApp ?? footerSetting?.storePhone;
  const hours = footerSetting?.contactHours;
  const mapEmbed = footerSetting?.contactMapEmbed;

  return (
    <footer className="bg-[#1F416B] text-white">
      <div className="mx-auto max-w-[1200px] px-6 py-10 md:px-0 md:py-11">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4 md:gap-12">
          {/* Brand */}
          <AnimateOnScroll delay={0} y={20}>
            <div>
              <h2 className="mb-4 text-[23px] font-bold tracking-tight text-white">{storeName}</h2>
              {footerSetting?.footerSubtitle && (
                <p className="mb-4 text-[13px] font-semibold text-[#F4C9B8]">{footerSetting.footerSubtitle}</p>
              )}
              <p className="max-w-[270px] text-[15px] leading-6 text-white/75">{footerSetting?.footerMiniDescription ?? footerDescription}</p>
              <div className="mt-7 flex items-center gap-4">
                {socialMedia.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.platform}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-all duration-200 hover:scale-110 hover:bg-[#F4C9B8] hover:text-[#1F416B] active:scale-95"
                  >
                    <img src={`https://cdn.simpleicons.org/${social.icon}/ffffff`} alt={social.platform} className="h-5 w-5 object-contain" />
                  </a>
                ))}
              </div>
            </div>
          </AnimateOnScroll>

          {/* Navigation */}
          <AnimateOnScroll delay={80} y={20}>
            <div>
              <h3 className="mb-5 text-[12px] font-bold uppercase tracking-wide text-white">{t("navigation")}</h3>
              <nav className="flex flex-col gap-3">
                {footerNavItems.map((item) => (
                  <Link key={item.id} href={item.href} className="group relative w-fit text-[15px] text-white/75 transition-colors duration-200 hover:text-white">
                    {locale === "en" ? item.label_en : item.label_id}
                    <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-[#F4C9B8] transition-all duration-300 group-hover:w-full" />
                  </Link>
                ))}
              </nav>
            </div>
          </AnimateOnScroll>

          {/* Products */}
          <AnimateOnScroll delay={160} y={20}>
            <div>
              <h3 className="mb-5 text-[12px] font-bold uppercase tracking-wide text-white">{t("ourProducts")}</h3>
              <nav className="flex flex-col gap-3">
                {[
                  [footerSetting?.footerProduct1Label, footerSetting?.footerProduct1Url],
                  [footerSetting?.footerProduct2Label, footerSetting?.footerProduct2Url],
                  [footerSetting?.footerProduct3Label, footerSetting?.footerProduct3Url],
                  [footerSetting?.footerProduct4Label, footerSetting?.footerProduct4Url],
                ].filter(([label, href]) => label && href).map(([label, href]) => (
                  <Link key={href} href={href!} className="group relative w-fit text-[15px] text-white/75 transition-colors duration-200 hover:text-white">
                    {label}
                    <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-[#F4C9B8] transition-all duration-300 group-hover:w-full" />
                  </Link>
                ))}
                <Link href={`/${locale}/katalog`} className="mt-1 inline-flex w-fit items-center gap-1 text-[14px] font-medium text-[#F4C9B8] transition-all duration-200 hover:gap-2 hover:text-white">
                  {viewAllLabel}
                  <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                </Link>
              </nav>
            </div>
          </AnimateOnScroll>

          {/* Contact */}
          <AnimateOnScroll delay={240} y={20}>
            <div>
              <h3 className="mb-5 text-[12px] font-bold uppercase tracking-wide text-white">{tNav("contactUs")}</h3>
              <div className="flex flex-col gap-5">
                {address && (
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 shrink-0 text-[20px] text-[#F4C9B8]">⌖</span>
                    <p className="text-[15px] leading-6 text-white/75">{address}</p>
                  </div>
                )}
                {phone && (
                  <a href={`tel:${phone.replace(/\s|-/g, "")}`} className="group flex items-center gap-3 transition-colors duration-200">
                    <span className="shrink-0 text-[19px] text-[#00D97E] transition-transform duration-200 group-hover:scale-110">▤</span>
                    <p className="text-[15px] text-white/75 transition-colors duration-200 group-hover:text-white">{phone}</p>
                  </a>
                )}
                {email && (
                  <a href={`mailto:${email}`} className="group flex items-center gap-3 transition-colors duration-200">
                    <span className="shrink-0 text-[#F4C9B8] transition-transform duration-200 group-hover:scale-110">
                      <Mail className="w-5 h-5" />
                    </span>
                    <p className="text-[15px] text-white/75 transition-colors duration-200 group-hover:text-white">{email}</p>
                  </a>
                )}
                {hours && <p className="text-[15px] leading-6 text-white/75">{hours}</p>}
                {mapEmbed && (
                  <iframe src={mapEmbed} className="w-full h-32 rounded-lg border-0" loading="lazy" title="Google Maps"></iframe>
                )}
              </div>
            </div>
          </AnimateOnScroll>
        </div>

        {/* Divider */}
        <div className="my-10 border-t border-white/15" />

        {/* Bottom Footer */}
        <AnimateOnScroll delay={0} y={10}>
          <div className="flex flex-col gap-4 text-[13px] text-white/75 md:flex-row md:items-center md:justify-between">
            <p>
              © {new Date().getFullYear()} {storeName}. {locale === "en" ? footerSetting?.rightsEn ?? t("rights") : footerSetting?.rights ?? t("rights")}
            </p>
            <div className="flex items-center gap-7">
              {legalLinks.map((link) => (
                <Link key={link.id} href={link.slug} className="relative w-fit transition-colors duration-200 hover:text-white">
                  {locale === "en" ? link.title_en : link.title_id}
                </Link>
              ))}
            </div>
          </div>
        </AnimateOnScroll>
      </div>
    </footer>
  );
}
