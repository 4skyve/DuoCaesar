import { prisma } from "@/lib/prisma";

export type WebsiteContent = {
  storeName: string;
  storePhone: string;
  storeEmail: string;
  storeAddress: string;
  slogan: string;
  footerDescription: string;
  rights: string;

  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;

  aboutTitle: string;
  aboutDescription: string;
  aboutImage: string;

  ctaTitle: string;
  ctaSubtitle: string;
  ctaWhatsApp: string;

  // Beranda - Why Us
  why1Title: string;
  why1Desc: string;
  why2Title: string;
  why2Desc: string;
  why3Title: string;
  why3Desc: string;
  why4Title: string;
  why4Desc: string;
  why5Title: string;
  why5Desc: string;

  // Beranda - Sections
  categoryTitle: string;
  featuredTitle: string;
  laris: string;
  moreCategories: string;
  aboutBadge: string;
  aboutCta: string;
  ctaButton: string;

  // Tentang Kami
  heroDesc: string;
  profileBadge: string;
  profileTitle: string;
  galleryTitle: string;
  misiTitle: string;
  misiDesc: string;
  valueTitle: string;
  valueItems: string[]; // comma-separated string stored in DB, split here
};

const fallback: WebsiteContent = {
  storeName: "Duo Caesar",
  storePhone: "+62 812-3456-7890",
  storeEmail: "duocaesar@gmail.com",
  storeAddress: "Jl. Tanimbar No. 22, Kota Malang",
  slogan: "Grosir Snack Lengkap Untuk Usaha & Kebutuhan Anda",
  footerDescription:
    "Duo Caesar, mitra terpercaya Anda untuk kebutuhan grosir makanan ringan premium dan kebutuhan bisnis.",
  rights: "Hak cipta dilindungi undang-undang.",
  heroTitle: "Grosir Snack Lengkap Untuk Usaha & Kebutuhan Anda",
  heroSubtitle: "Pilihan snack terlengkap dari berbagai merek favorit dengan harga grosir terbaik dan stok selalu siap.",
  heroImage:
    "https://images.unsplash.com/photo-1620766958102-af71b50639cf?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  aboutTitle: "Tentang Duo Caesar",
  aboutDescription: "Mitra terpercaya Anda untuk kebutuhan grosir makanan ringan premium dan kebutuhan bisnis.",
  aboutImage:
    "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1800&q=85",
  ctaTitle: "Butuh Snack untuk Usaha Anda?",
  ctaSubtitle: "Hubungi kami sekarang juga via WhatsApp untuk informasi produk, harga, dan pemesanan!",
  ctaWhatsApp: "https://wa.me/6281234567890",

  // Beranda - Why Us
  why1Title: "Kualitas Terjamin",
  why1Desc: "Semua produk kami berkualitas tinggi dan aman dikonsumsi.",
  why2Title: "Harga Grosir",
  why2Desc: "Dapatkan harga terbaik untuk pembelian dalam jumlah besar.",
  why3Title: "Stok Lengkap",
  why3Desc: "Tersedia berbagai macam snack untuk kebutuhan usaha Anda.",
  why4Title: "Pemesanan Mudah",
  why4Desc: "Pesan melalui WhatsApp atau datang langsung ke toko kami.",
  why5Title: "Pengiriman Cepat",
  why5Desc: "Pesanan Anda akan segera diproses dan dikirim dengan aman.",

  // Beranda - Sections
  categoryTitle: "Kategori Populer",
  featuredTitle: "Produk Terlaris",
  laris: "Laris",
  moreCategories: "Lihat Semua Kategori",
  aboutBadge: "Tentang Kami",
  aboutCta: "Kontak Kami",
  ctaButton: "Hubungi via WhatsApp",

  // Tentang Kami
  heroDesc: "Tentang Duo Caesar Commerce",
  profileBadge: "Profil Perusahaan",
  profileTitle: "Mitra Terpercaya",
  galleryTitle: "Galeri Kami",
  misiTitle: "Visi & Misi",
  misiDesc: "Memberikan yang terbaik bagi pelanggan kami.",
  valueTitle: "Nilai Kami",
  valueItems: ["Kualitas", "Kepercayaan", "Kepuasan Pelanggan"],
};

export async function getWhatsAppLink(locale: string, text?: string): Promise<string> {
  const isEn = locale === "en";
  const setting = await prisma.storeSetting.findFirst();
  const rawPhone = (isEn ? setting?.storePhoneEn ?? setting?.storePhone : setting?.storePhone ?? setting?.storePhoneEn) ?? "6281234567890";
  const digits = String(rawPhone).replace(/[^0-9]/g, "");
  const suffix = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${digits}${suffix}`;
}

export async function getWebsiteContent(locale: string): Promise<WebsiteContent> {
  const isEn = locale === "en";

  const setting = await prisma.storeSetting.findFirst();

  const pick = (idVal: string | null | undefined, enVal: string | null | undefined, fb: any) => {
    const value = isEn ? (enVal ?? idVal) : (idVal ?? enVal);
    return value ?? fb;
  };

  const splitItems = (val: string | null | undefined, fb: string[]): string[] => {
    if (!val) return fb;
    return val.split(",").map((s) => s.trim()).filter(Boolean);
  };

  return {
    storeName: pick(setting?.storeName, null, fallback.storeName),
    storePhone: pick(setting?.storePhone, setting?.storePhoneEn, fallback.storePhone),
    storeEmail: pick(setting?.storeEmail, setting?.storeEmailEn, fallback.storeEmail),
    storeAddress: pick(setting?.storeAddress, setting?.storeAddressEn, fallback.storeAddress),
    slogan: pick(setting?.catalogDescription, setting?.sloganEn, fallback.slogan),
    footerDescription: pick(setting?.footerDescription, setting?.footerDescriptionEn, fallback.footerDescription),
    rights: pick(setting?.rights, setting?.rightsEn, fallback.rights),

    heroTitle: pick(setting?.heroTitle, setting?.heroTitleEn, fallback.heroTitle),
    heroSubtitle: pick(setting?.heroSubtitle, setting?.heroSubtitleEn, fallback.heroSubtitle),
    heroImage: setting?.heroImage ?? fallback.heroImage,

    aboutTitle: pick(setting?.aboutTitle, setting?.aboutTitleEn, fallback.aboutTitle),
    aboutDescription: pick(setting?.aboutDescription, setting?.aboutDescriptionEn, fallback.aboutDescription),
    aboutImage: setting?.aboutImage ?? fallback.aboutImage,

    ctaTitle: pick(setting?.ctaTitle, setting?.ctaTitleEn, fallback.ctaTitle),
    ctaSubtitle: pick(setting?.ctaSubtitle, setting?.ctaSubtitleEn, fallback.ctaSubtitle),
    ctaWhatsApp: await getWhatsAppLink(locale),

    // Beranda - Why Us
    why1Title: pick(setting?.why1Title, setting?.why1TitleEn, fallback.why1Title),
    why1Desc: pick(setting?.why1Desc, setting?.why1DescEn, fallback.why1Desc),
    why2Title: pick(setting?.why2Title, setting?.why2TitleEn, fallback.why2Title),
    why2Desc: pick(setting?.why2Desc, setting?.why2DescEn, fallback.why2Desc),
    why3Title: pick(setting?.why3Title, setting?.why3TitleEn, fallback.why3Title),
    why3Desc: pick(setting?.why3Desc, setting?.why3DescEn, fallback.why3Desc),
    why4Title: pick(setting?.why4Title, setting?.why4TitleEn, fallback.why4Title),
    why4Desc: pick(setting?.why4Desc, setting?.why4DescEn, fallback.why4Desc),
    why5Title: pick(setting?.why5Title, setting?.why5TitleEn, fallback.why5Title),
    why5Desc: pick(setting?.why5Desc, setting?.why5DescEn, fallback.why5Desc),

    // Beranda - Sections
    categoryTitle: pick(setting?.categoryTitle, setting?.categoryTitleEn, fallback.categoryTitle),
    featuredTitle: pick(setting?.featuredTitle, setting?.featuredTitleEn, fallback.featuredTitle),
    laris: pick(setting?.laris, setting?.larisEn, fallback.laris),
    moreCategories: pick(setting?.moreCategories, setting?.moreCategoriesEn, fallback.moreCategories),
    aboutBadge: pick(setting?.aboutBadge, setting?.aboutBadgeEn, fallback.aboutBadge),
    aboutCta: pick(setting?.aboutCta, setting?.aboutCtaEn, fallback.aboutCta),
    ctaButton: pick(setting?.ctaButton, setting?.ctaButtonEn, fallback.ctaButton),

    // Tentang Kami
    heroDesc: pick(setting?.heroDesc, setting?.heroDescEn, fallback.heroDesc),
    profileBadge: pick(setting?.profileBadge, setting?.profileBadgeEn, fallback.profileBadge),
    profileTitle: pick(setting?.profileTitle, setting?.profileTitleEn, fallback.profileTitle),
    galleryTitle: pick(setting?.galleryTitle, setting?.galleryTitleEn, fallback.galleryTitle),
    misiTitle: pick(setting?.misiTitle, setting?.misiTitleEn, fallback.misiTitle),
    misiDesc: pick(setting?.misiDesc, setting?.misiDescEn, fallback.misiDesc),
    valueTitle: pick(setting?.valueTitle, setting?.valueTitleEn, fallback.valueTitle),
    valueItems: splitItems(
      isEn ? setting?.valueItemsEn : setting?.valueItems,
      fallback.valueItems
    ),
  };
}

export async function getWebsiteFooterContent(locale: string) {
  const isEn = locale === "en";
  const setting = await prisma.storeSetting.findFirst();
  const navItems = await prisma.navigation_items.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
  });

  return {
    storeName: setting?.storeName ?? "Duo Caesar",
    slogan: isEn ? (setting?.sloganEn ?? "") : "",
    description: isEn ? (setting?.footerDescriptionEn ?? setting?.footerDescription ?? "") : setting?.footerDescription ?? "",
    navigation: navItems.map((n) => ({
      id: n.id,
      label: isEn ? n.label_en : n.label_id,
      href: n.href,
    })),
    storeAddress: isEn ? (setting?.storeAddressEn ?? setting?.storeAddress ?? "") : setting?.storeAddress ?? "",
    storePhone: isEn ? (setting?.storePhoneEn ?? setting?.storePhone ?? "") : setting?.storePhone ?? "",
    storeEmail: isEn ? (setting?.storeEmailEn ?? setting?.storeEmail ?? "") : setting?.storeEmail ?? "",
    rights: isEn ? (setting?.rightsEn ?? "") : "",
    socialMedia: {
      instagram: setting?.instagramUrl || "#",
      facebook: setting?.facebookUrl || "#",
    },
  };
}