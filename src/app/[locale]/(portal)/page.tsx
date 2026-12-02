import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getActiveProducts, getCategories, getTopSellingProducts } from "@/actions/product";
import { AnimateOnScroll } from "@/components/animate-on-scroll";
import { ClickableImage } from "@/components/portal/clickable-image";
import { TypewriterHeading } from "@/components/portal/typewriter-heading";
import { prisma } from "@/lib/prisma";
import { getWhatsAppLink } from "@/lib/website-content";

/* MANUAL ICONS  */
function IconPackage({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" />
      <path d="M3 8l9 5 9-5" />
      <path d="M12 13v8" />
    </svg>
  );
}

function IconPercent({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <line x1="19" y1="5" x2="5" y2="19" />
      <circle cx="6.5" cy="6.5" r="2.5" />
      <circle cx="17.5" cy="17.5" r="2.5" />
    </svg>
  );
}

function IconBoxes({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="3" y="10" width="8" height="8" rx="1" />
      <rect x="13" y="6" width="8" height="8" rx="1" />
    </svg>
  );
}

function IconZap({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M13 2 3 14h6l-1 8 10-13h-6l1-7z" />
    </svg>
  );
}

function IconSmile({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 13.5s1.5 2 4 2 4-2 4-2" />
      <line x1="9" y1="9.5" x2="9.01" y2="9.5" />
      <line x1="15" y1="9.5" x2="15.01" y2="9.5" />
    </svg>
  );
}

function IconGrid({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <rect x="3" y="3" width="8" height="8" rx="2" />
      <rect x="13" y="3" width="8" height="8" rx="2" />
      <rect x="3" y="13" width="8" height="8" rx="2" />
      <rect x="13" y="13" width="8" height="8" rx="2" />
    </svg>
  );
}

function IconDots({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <circle cx="5" cy="12" r="2" />
      <circle cx="12" cy="12" r="2" />
      <circle cx="19" cy="12" r="2" />
    </svg>
  );
}

function IconHeart({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 21.35 10.55 20C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.5l-1.45 1.35Z" />
    </svg>
  );
}

function IconWhatsApp({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 448 512" fill="currentColor" className={className}>
      <path d="M380.9 97.1C339 55.1 283.2 32.3 223.9 32.3c-134.4 0-243.6 109.3-243.6 243.6 0 44.2 12.1 87.6 35.3 125.6L0 512l111.4-29.2c36.2 19.8 77 30.2 118.8 30.2 134.4 0 243.6-109.3 243.6-243.6 0-63.4-24.8-123.1-66.9-165.5zM223.9 438.5c-37.1 0-73.3-9.9-105.1-28.6l-7.5-4.5-78.5 20.6 20.9-76.3-4.9-7.7c-20.7-33-31.6-70.6-31.6-109.2 0-117.8 95.8-213.6 213.6-213.6 57.1 0 110.8 22.2 151.1 62.6 40.4 40.4 62.6 94.1 62.6 151.1 0 117.8-95.8 213.6-213.6 213.6zm102.5-155.8c-5.6-2.8-33.1-16.3-38.3-18.1-5.2-1.8-9-2.8-12.8 2.8-3.8 5.6-14.7 18.1-18 21.8-3.3 3.7-6.5 4.2-12.1 1.4-5.6-2.8-23.7-8.7-45.2-27.9-16.7-14.9-28-33.3-31.3-38.9-3.3-5.6-.4-8.6 2.5-11.4 2.6-2.5 5.6-6.5 8.4-9.7 2.8-3.2 3.8-5.5 5.7-9.2 1.9-3.7 1-6.9-.5-9.7-1.5-2.8-12.8-30.8-17.5-42.2-4.6-11.1-9.2-9.6-12.8-9.8-3.3-.2-7.1-.2-10.9-.2-3.8 0-10 1.4-15.2 7.3-5.2 5.9-19.9 19.4-19.9 47.3 0 27.9 20.2 54.8 23 58.7 2.8 3.9 39.7 60.7 96.2 85.1 13.4 5.8 23.9 9.3 32.1 11.9 13.5 4.3 25.8 3.7 35.5 2.2 10.9-1.6 33.1-13.5 37.7-26.6 4.6-13.1 4.6-24.3 3.2-26.6-1.4-2.3-5.1-3.7-10.7-6.5z" />
    </svg>
  );
}

function IconChat({ className }: { className?: string }) {
  return <IconWhatsApp className={className} />;
}

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  const t = await getTranslations({
    locale,
    namespace: "portal",
  });

  const tc = await getTranslations({
    locale,
    namespace: "common",
  });

  const tNav = await getTranslations({
    locale,
    namespace: "portalNav",
  });

  const setting = await prisma.storeSetting.findFirst();
  const isEn = locale === "en";
  const cmsText = (id: string | null | undefined, en: string | null | undefined, fallback: string) =>
    (isEn ? en : id) || fallback;
  const waHref = await getWhatsAppLink(locale);

  const [products, categoriesData, topSellingData] = await Promise.all([
    getActiveProducts(),
    getCategories(),
    getTopSellingProducts(5),
  ]);
  const categories = (categoriesData as { items: any[] }).items;

  const topSellingIds = new Set(topSellingData.map((item) => item.productId));
  const featured = products.filter((p) => topSellingIds.has(p.id)).slice(0, 5);

  const heroImage = setting?.heroImage ||
    "https://images.unsplash.com/photo-1620766958102-af71b50639cf?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";

  const aboutImage = setting?.aboutImage ||
    "https://images.unsplash.com/photo-1554702309-b733f9d3a552?q=80&w=1065&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";

  const categoryImages = [
    "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1621939514649-280e2aa55345?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1575377427642-087cf684f04d?auto=format&fit=crop&w=500&q=80",
  ];

  const productImages = [
    "https://images.unsplash.com/photo-1621939514649-280e2aa55345?auto=format&fit=crop&w=700&q=85",
    "https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&w=700&q=85",
    "https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=700&q=85",
    "https://images.unsplash.com/photo-1582058091505-f87a2e55a40f?auto=format&fit=crop&w=700&q=85",
  ];

  const whyIcons = [IconPackage, IconPercent, IconBoxes, IconZap, IconSmile];
  let cmsWhy: any[] = [];
  try { cmsWhy = setting?.whyUsItems ? JSON.parse(setting.whyUsItems) : []; } catch {}
  const whyUsItems = (cmsWhy.length ? cmsWhy : [1, 2, 3, 4, 5].map((n) => ({
    title: t(`why${n}Title`), desc: t(`why${n}Desc`), icon: n - 1,
  }))).map((item: any, index: number) => ({
    icon: whyIcons[index % whyIcons.length],
    title: item.title || cmsText(item.titleId, item.titleEn, t(`why${index + 1}Title`)),
    desc: item.desc || cmsText(item.descId, item.descEn, t(`why${index + 1}Desc`)),
  }));

  // Gambar kategori: ambil random dari salah satu produk yang ada di kategori tsb
  const categoryImageMap = new Map<string, string>();
  for (const category of categories) {
    const categoryProducts = products.filter(
      (p) => p.categoryId === category.id && (p as any).imageUrl
    );
    if (categoryProducts.length > 0) {
      const randomProduct =
        categoryProducts[Math.floor(Math.random() * categoryProducts.length)];
      categoryImageMap.set(category.id, (randomProduct as any).imageUrl);
    }
  }

  const visibleCategories = categories.slice(0, 6);

  return (
    <div className="bg-[#EEF3FF]">

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#1F416B] pb-6 text-white">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-8 px-5 py-8 sm:gap-8 sm:py-10 md:grid-cols-2 md:gap-10 md:px-6 md:py-12 lg:px-0">

          {/* Hero Text */}
          <div>
            <AnimateOnScroll y={16}>
              <TypewriterHeading
                lines={[cmsText(setting?.heroTitle, setting?.heroTitleEn, t("heroTitle"))]}
                className="max-w-[560px] text-[clamp(1.6rem,4.8vw,2.75rem)] font-bold leading-[1.15] tracking-tight"
              />
            </AnimateOnScroll>

            <AnimateOnScroll delay={90} y={14}>
              <p className="mt-3 max-w-[500px] text-[13px] leading-6 text-white/75 sm:mt-4 sm:text-sm md:text-[14px]">
                {cmsText(setting?.heroSubtitle, setting?.heroSubtitleEn, t("landingSubtitle"))}
              </p>
            </AnimateOnScroll>

            {/* Buttons */}
            <AnimateOnScroll delay={180} y={12}>
              <div className="mt-5 flex flex-wrap gap-3 sm:mt-6">
                <Link
                  href={`/${locale}/katalog`}
                  className="rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#1F416B] transition hover:scale-105 hover:bg-white/90 active:scale-95 sm:px-6 sm:py-3 sm:text-sm"
                >
                  {t("heroExplore")}
                </Link>

                <Link
                  href={`/${locale}/kontak`}
                  className="rounded-full border border-white/50 px-5 py-2.5 text-xs font-semibold text-white transition hover:scale-105 hover:bg-white/10 active:scale-95 sm:px-6 sm:py-3 sm:text-sm"
                >
                  {t("heroContact")}
                </Link>
              </div>
            </AnimateOnScroll>

            {/* Features */}
            <AnimateOnScroll delay={270} y={10}>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-white/75 sm:mt-6 sm:gap-x-6 sm:gap-y-3 sm:text-xs">
                <span className="flex items-center gap-1.5">
                  <IconPackage className="h-3.5 w-3.5" /> {cmsText(setting?.heroBadge1, setting?.heroBadge1En, t("heroBadge1"))}
                </span>
                <span className="flex items-center gap-1.5">
                  <IconPercent className="h-3.5 w-3.5" /> {cmsText(setting?.heroBadge2, setting?.heroBadge2En, t("heroBadge2"))}
                </span>
                <span className="flex items-center gap-1.5">
                  <IconBoxes className="h-3.5 w-3.5" /> {cmsText(setting?.heroBadge3, setting?.heroBadge3En, t("heroBadge3"))}
                </span>
              </div>
            </AnimateOnScroll>
          </div>

          {/* Hero Image */}
          <AnimateOnScroll delay={200} y={24}>
            <div className="group overflow-hidden rounded-xl bg-white/10 sm:rounded-sm">
              <ClickableImage
                src={heroImage}
                alt="Snack grosir"
                className="aspect-[16/10] transition-transform duration-500 group-hover:scale-105 md:aspect-[4/3]"
              />
            </div>
          </AnimateOnScroll>
        </div>
      </section>


      {/* CATEGORY */}
      <div className="relative">
        <div className="absolute inset-x-0 top-0 h-1/2 rounded-b-[28px] bg-[#1F416B] sm:rounded-b-[36px]" />

        <section className="relative z-10 mx-auto max-w-[1120px] px-5 md:px-6 lg:px-0">
          <AnimateOnScroll>
            <div className="rounded-2xl bg-white px-5 py-5 shadow-[0_12px_30px_rgba(0,0,0,0.12)] sm:px-6 sm:py-6">

              <div className="mb-4 flex items-center justify-between gap-3 sm:mb-5">
                <AnimateOnScroll y={10}>
                  <h2 className="text-base font-bold text-[#182235] sm:text-lg md:text-xl">
                    {t("categoryTitle")}
                  </h2>
                </AnimateOnScroll>

                <AnimateOnScroll delay={80} y={10}>
                  <Link
                    href={`/${locale}/katalog`}
                    className="hidden shrink-0 text-xs font-semibold text-[#1F416B] transition hover:underline md:block"
                  >
                    {tNav("viewAllCategories")} →
                  </Link>
                </AnimateOnScroll>
              </div>

              <div className="grid grid-cols-4 gap-x-2 gap-y-4 sm:grid-cols-4 md:grid-cols-8">

                {/* Semua kategori */}
                <AnimateOnScroll y={14}>
                  <Link
                    href={`/${locale}/katalog`}
                    className="group flex w-full flex-col items-center gap-2 text-center"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF1FE] text-[#1F416B] transition group-hover:bg-[#DCE5FF] sm:h-16 sm:w-16">
                      <IconGrid className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>

                    <span className="text-[11px] font-semibold leading-tight text-[#253044] sm:text-xs">
                      {tNav("all")}
                    </span>
                  </Link>
                </AnimateOnScroll>

                {/* Categories */}
                {visibleCategories.map((category, index) => (
                  <AnimateOnScroll key={category.id} delay={(index + 1) * 70} y={14}>
                    <Link
                      href={`/${locale}/katalog?category=${category.id}`}
                      className="group flex w-full flex-col items-center gap-2 text-center"
                    >
                      <div className="h-14 w-14 overflow-hidden rounded-2xl bg-[#EEF1FE] sm:h-16 sm:w-16">
                        <ClickableImage
                          src={categoryImageMap.get(category.id) || categoryImages[index % categoryImages.length]}
                          alt={category.name}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                        />
                      </div>

                      <span className="line-clamp-1 text-[11px] font-semibold leading-tight text-[#253044] sm:text-xs">
                        {category.name}
                      </span>
                    </Link>
                  </AnimateOnScroll>
                ))}

                {/* Lainnya */}
                <AnimateOnScroll delay={(visibleCategories.length + 1) * 70} y={14}>
                  <Link
                    href={`/${locale}/katalog`}
                    className="group flex w-full flex-col items-center gap-2 text-center"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF1FE] text-[#8891A3] transition group-hover:bg-[#DCE5FF] group-hover:text-[#1F416B] sm:h-16 sm:w-16">
                      <IconDots className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>

                    <span className="text-[11px] font-semibold leading-tight text-[#253044] sm:text-xs">
                      {t("moreCategories")}
                    </span>
                  </Link>
                </AnimateOnScroll>

              </div>
            </div>
          </AnimateOnScroll>
        </section>
      </div>


      {/*  TENTANG KAMI*/}
      <section className="mx-auto max-w-[1200px] px-5 py-12 sm:py-16 md:px-6 md:py-20 lg:px-0">
        <div className="grid grid-cols-1 items-center gap-8 sm:gap-10 md:grid-cols-2 md:gap-16 lg:gap-20">

          {/* IMAGE LEFT */}
          <AnimateOnScroll className="order-2 md:order-1" y={24}>
            <div className="group overflow-hidden rounded-2xl">
              <ClickableImage
                src={aboutImage}
                alt="Tentang Duo Caesar"
                className="aspect-[5/4] transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </AnimateOnScroll>

          {/* TEXT RIGHT */}
          <div className="order-1 md:order-2">
            <AnimateOnScroll delay={60} y={12}>
              <p className="text-xs font-bold tracking-wide text-[#1F416B]">
                {t("aboutBadge")}
              </p>
            </AnimateOnScroll>

            <AnimateOnScroll delay={130} y={16}>
              <h2 className="mt-2 max-w-[470px] text-2xl font-bold leading-tight text-[#182235] sm:text-3xl md:text-[34px]">
                {cmsText(setting?.aboutTitle, setting?.aboutTitleEn, t("aboutTitle"))}
              </h2>
            </AnimateOnScroll>

            <AnimateOnScroll delay={200} y={14}>
              <p className="mt-3 max-w-[500px] text-[13px] leading-6 text-[#667085] sm:mt-4 sm:text-sm">
                {cmsText(setting?.aboutDesc ?? setting?.aboutDescription, setting?.aboutDescEn ?? setting?.aboutDescriptionEn, t("aboutDesc"))}
              </p>
            </AnimateOnScroll>

            <AnimateOnScroll delay={270} y={10}>
              <Link
                href={`/${locale}/tentang-kami`}
                className="mt-5 inline-flex rounded-full bg-[#1F416B] px-5 py-3 text-xs font-semibold text-white transition hover:scale-105 hover:bg-[#173555] active:scale-95"
              >
                {t("aboutCta")}
              </Link>
            </AnimateOnScroll>
          </div>

        </div>
      </section>


      {/* PRODUK TERLARIS*/}
      <section className="mx-auto max-w-[1200px] px-5 pb-12 sm:pb-16 md:px-6 lg:px-0">

        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 sm:mb-5">
          <AnimateOnScroll>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-[#182235] sm:text-xl">
                {t("featuredTitle")}
              </h2>

              <span className="flex items-center gap-1 rounded-full bg-blue-50 px-2 py-1 text-[9px] font-semibold text-[#1F416B]">
                <IconHeart className="h-2.5 w-2.5" /> {t("bestSeller")}
              </span>
            </div>
          </AnimateOnScroll>

          <AnimateOnScroll delay={80}>
            <Link
              href={`/${locale}/katalog`}
              className="text-xs font-semibold text-[#1F416B] transition hover:underline"
            >
              {tNav("viewAllProducts")} →
            </Link>
          </AnimateOnScroll>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-3.5 md:grid-cols-3 lg:grid-cols-5">

          {featured.map((product, index) => (
            <AnimateOnScroll key={product.id} delay={index * 90} y={20}>
              <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">

                {/* Image */}
                <div className="group relative aspect-[1.35/1] overflow-hidden bg-neutral-100">
                  <span className="absolute left-2 top-2 z-10 rounded-full bg-[#1F416B] px-2 py-1 text-[8px] font-semibold text-white">
                    {t("laris")}
                  </span>

                  <ClickableImage
                    src={(product as any).imageUrl || productImages[index % productImages.length]}
                    alt={product.name}
                    className="h-full w-full transition-transform duration-300 group-hover:scale-110"
                  />
                </div>

                {/* Product info */}
                <div className="p-2.5 sm:p-3">

                  <Link href={`/${locale}/produk/${product.id}`}>
                    <h3 className="truncate text-xs font-semibold text-[#253044] hover:text-[#1F416B]">
                      {product.name}
                    </h3>
                  </Link>

                  <div className="mt-3 sm:mt-4">
                    <span className="text-sm font-bold text-[#1F416B]">
                      {tc("currencyPrefix")}
                      {product.price.toLocaleString("id-ID")}
                    </span>

                    <span className="ml-1 text-[10px] text-neutral-400">
                      {t("perPack")}
                    </span>
                  </div>

                  <p className="mt-1 text-[10px] font-medium text-emerald-600">
                    {t("stockCount", { n: product.stock })}
                  </p>

                </div>
              </div>
            </AnimateOnScroll>
          ))}

        </div>
      </section>


      {/* CTA*/}
      <section className="mx-auto max-w-[1200px] px-5 pb-12 sm:pb-16 md:px-6 lg:px-0">
        <div className="relative flex flex-col items-center overflow-hidden rounded-2xl bg-[#1F416B] px-6 py-9 text-center text-white sm:py-10 md:px-8 md:py-12">
          <div aria-hidden className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-[#4C7AB5]/40 blur-2xl" />
          <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 hidden w-24 opacity-20 md:block" style={{ backgroundImage: "radial-gradient(white 1px, transparent 1px)", backgroundSize: "14px 14px" }} />
          <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 hidden w-24 opacity-20 md:block" style={{ backgroundImage: "radial-gradient(white 1px, transparent 1px)", backgroundSize: "14px 14px" }} />

          <div className="relative">
            <AnimateOnScroll y={14}>
              <h2 className="text-xl font-bold sm:text-2xl md:text-[25px]">
                {t("ctaTitle")}
              </h2>
            </AnimateOnScroll>

            <AnimateOnScroll delay={90} y={12}>
              <p className="mx-auto mt-3 max-w-[470px] text-xs leading-5 text-white/70">
                {t("ctaSubtitle")}
              </p>
            </AnimateOnScroll>

            <AnimateOnScroll delay={180} y={10}>
              <a
                href={waHref}
                className="mt-6 inline-flex items-center rounded-full bg-white px-5 py-3 text-xs font-bold text-[#182235] transition hover:scale-105 hover:bg-neutral-100 active:scale-95"
              >
                <span className="relative mr-2 flex h-5 w-5 items-center justify-center rounded-full bg-green-500 text-white">
                  <IconChat className="h-3 w-3" />
                  <span className="absolute -right-0.5 -top-0.5 h-2 w-2 animate-ping rounded-full bg-green-400" />
                  <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-green-500" />
                </span>
                {t("ctaButton")}
              </a>
            </AnimateOnScroll>
          </div>

        </div>
      </section>


      {/* KENAPA MEMILIH KAMI */}
      <section className="mx-auto max-w-[1200px] px-5 pb-12 sm:pb-16 md:px-6 lg:px-0">

        <AnimateOnScroll>
          <h2 className="text-lg font-bold text-[#182235] sm:text-xl">
            {cmsText(setting?.whyTitleId, setting?.whyTitleEn, t("whyTitle"))}
          </h2>
        </AnimateOnScroll>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:mt-5 sm:grid-cols-3 md:grid-cols-5">

          {whyUsItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <AnimateOnScroll key={item.title} delay={index * 80} y={18}>
                <div className="h-full rounded-xl border border-neutral-200 bg-white p-4 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-md sm:p-5">

                  <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-[#EEF5FF] text-[#1F416B] sm:h-10 sm:w-10">
                    <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                  </div>

                  <h3 className="mt-3 text-xs font-bold text-[#253044] sm:mt-4">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-[10px] leading-4 text-neutral-400">
                    {item.desc}
                  </p>

                </div>
              </AnimateOnScroll>
            );
          })}

        </div>
      </section>

    </div>
  );
}