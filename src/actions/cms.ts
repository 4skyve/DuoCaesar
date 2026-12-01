"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

// FAQ Categories
export async function getFAQCategories() {
  return prisma.fAQCategory.findMany({
    orderBy: { order: "asc" },
    include: {
      faqs: {
        orderBy: { order: "asc" },
        where: { isActive: true },
      },
    },
  });
}

export async function createFAQCategory(locale: string, data: { name: string; nameEn?: string; order?: number }) {
  const category = await prisma.fAQCategory.create({
    data: {
      name: data.name,
      nameEn: data.nameEn,
      order: data.order ?? 0,
    },
  });
  revalidatePath(`/${locale}/cms/faq`);
  revalidatePath(`/${locale}/faq`);
  return category;
}

export async function updateFAQCategory(
  locale: string,
  id: string,
  data: { name?: string; nameEn?: string; order?: number; isActive?: boolean }
) {
  await prisma.fAQCategory.update({
    where: { id },
    data,
  });
  revalidatePath(`/${locale}/cms/faq`);
  revalidatePath(`/${locale}/faq`);
}

export async function deleteFAQCategory(locale: string, id: string) {
  await prisma.fAQCategory.delete({
    where: { id },
  });
  revalidatePath(`/${locale}/cms/faq`);
  revalidatePath(`/${locale}/faq`);
}

// FAQs
export async function getFAQs(locale?: string, categoryId?: string) {
  const where: any = { isActive: true };
  if (categoryId) where.categoryId = categoryId;

  return prisma.fAQ.findMany({
    where,
    orderBy: [{ categoryId: "asc" }, { order: "asc" }],
    include: { category: true },
  });
}

export async function createFAQ(
  locale: string,
  data: {
    categoryId: string;
    question: string;
    questionEn?: string;
    answer: string;
    answerEn?: string;
    order?: number;
  }
) {
  const faq = await prisma.fAQ.create({
    data: {
      categoryId: data.categoryId,
      question: data.question,
      questionEn: data.questionEn,
      answer: data.answer,
      answerEn: data.answerEn,
      order: data.order ?? 0,
    },
  });
  revalidatePath(`/${locale}/cms/faq`);
  revalidatePath(`/${locale}/faq`);
  return faq;
}

export async function updateFAQ(
  locale: string,
  id: string,
  data: {
    question?: string;
    questionEn?: string;
    answer?: string;
    answerEn?: string;
    order?: number;
    isActive?: boolean;
  }
) {
  await prisma.fAQ.update({
    where: { id },
    data,
  });
  revalidatePath(`/${locale}/cms/faq`);
  revalidatePath(`/${locale}/faq`);
}

export async function deleteFAQ(locale: string, id: string) {
  await prisma.fAQ.delete({
    where: { id },
  });
  revalidatePath(`/${locale}/cms/faq`);
  revalidatePath(`/${locale}/faq`);
}

// Media
export async function getMedia(category?: string) {
  const where: any = {};
  if (category) where.category = category;

  return prisma.media.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
}

export async function createMedia(
  locale: string,
  data: {
    name: string;
    url: string;
    alt?: string;
    category?: string;
    format?: string;
    size?: number;
  }
) {
  const media = await prisma.media.create({
    data,
  });
  revalidatePath(`/${locale}/cms/media-library`);
  revalidatePath(`/${locale}`);
  return media;
}

export async function updateMedia(
  locale: string,
  id: string,
  data: { name?: string; alt?: string; category?: string }
) {
  await prisma.media.update({
    where: { id },
    data,
  });
  revalidatePath(`/${locale}/cms/media-library`);
  revalidatePath(`/${locale}`);
}

export async function deleteMedia(locale: string, id: string) {
  await prisma.media.delete({
    where: { id },
  });
  revalidatePath(`/${locale}/cms/media-library`);
  revalidatePath(`/${locale}`);
}

// Website Settings (bilingual)
export async function getWebsiteSettings() {
  return prisma.storeSetting.findFirst();
}

export async function updateWebsiteSetting(
  locale: string,
  lang: "id" | "en",
  data: {
    storeName?: string;
    storePhone?: string;
    storeEmail?: string;
    storeAddress?: string;
    slogan?: string;
    footerDescription?: string;
    rights?: string;
    heroTitle?: string;
    heroSubtitle?: string;
    heroImage?: string;
    aboutTitle?: string;
    aboutDescription?: string;
    aboutImage?: string;
    ctaTitle?: string;
    ctaSubtitle?: string;
    ctaWhatsApp?: string;
    ctaButton?: string;
    whyUsItems?: string;
    whyTitleId?: string;
    whyTitleEn?: string;
    heroBadge1?: string;
    heroBadge1En?: string;
    heroBadge2?: string;
    heroBadge2En?: string;
    heroBadge3?: string;
    heroBadge3En?: string;
    // Why Us
    why1Title?: string;
    why1Desc?: string;
    why2Title?: string;
    why2Desc?: string;
    why3Title?: string;
    why3Desc?: string;
    why4Title?: string;
    why4Desc?: string;
    why5Title?: string;
    why5Desc?: string;
    // Sections
    categoryTitle?: string;
    featuredTitle?: string;
    laris?: string;
    moreCategories?: string;
    aboutBadge?: string;
    aboutCta?: string;
    // Tentang Kami
    heroDesc?: string;
    profileBadge?: string;
    profileTitle?: string;
    galleryTitle?: string;
    misiTitle?: string;
    misiDesc?: string;
    valueTitle?: string;
    valueItems?: string;
    profileDescription?: string;
    profileImage?: string;
    aboutGallery?: string;
    // Kontak
    contactPhone?: string;
    contactEmail?: string;
    contactAddress?: string;
    contactWhatsApp?: string;
    contactHours?: string;
    contactMapEmbed?: string;
  }
) {
  const existing = await prisma.storeSetting.findFirst();
  const updateData: Record<string, unknown> = {};
  const isEn = lang === "en";

  // Shared fields
  if (data.storeName !== undefined) updateData.storeName = data.storeName;
  if (data.ctaWhatsApp !== undefined) updateData.ctaWhatsApp = data.ctaWhatsApp;
  if (data.heroImage !== undefined) updateData.heroImage = data.heroImage;
  if (data.aboutImage !== undefined) updateData.aboutImage = data.aboutImage;
  if (data.profileImage !== undefined) updateData.profileImage = data.profileImage;
  if (data.aboutGallery !== undefined) updateData.aboutGallery = data.aboutGallery;
  if (data.whyUsItems !== undefined) updateData.whyUsItems = data.whyUsItems;
  if (data.contactMapEmbed !== undefined) updateData.contactMapEmbed = data.contactMapEmbed;
  if (data.contactHours !== undefined) updateData.contactHours = data.contactHours;
  if (data.contactPhone !== undefined) updateData.contactPhone = data.contactPhone;
  if (data.contactEmail !== undefined) updateData.contactEmail = data.contactEmail;
  if (data.contactAddress !== undefined) updateData.contactAddress = data.contactAddress;
  if (data.contactWhatsApp !== undefined) updateData.contactWhatsApp = data.contactWhatsApp;
  if (data.whyTitleId !== undefined) updateData[isEn ? "whyTitleEn" : "whyTitleId"] = data.whyTitleId;
  if (data.heroBadge1 !== undefined) updateData[isEn ? "heroBadge1En" : "heroBadge1"] = data.heroBadge1;
  if (data.heroBadge2 !== undefined) updateData[isEn ? "heroBadge2En" : "heroBadge2"] = data.heroBadge2;
  if (data.heroBadge3 !== undefined) updateData[isEn ? "heroBadge3En" : "heroBadge3"] = data.heroBadge3;

  const bilingualMap: [keyof typeof data, string, string][] = [
    ["storePhone", "storePhone", "storePhoneEn"],
    ["storeEmail", "storeEmail", "storeEmailEn"],
    ["storeAddress", "storeAddress", "storeAddressEn"],
    ["slogan", "catalogDescription", "sloganEn"],
    ["footerDescription", "footerDescription", "footerDescriptionEn"],
    ["rights", "rights", "rightsEn"],
    ["heroTitle", "heroTitle", "heroTitleEn"],
    ["heroSubtitle", "heroSubtitle", "heroSubtitleEn"],
    ["aboutTitle", "aboutTitle", "aboutTitleEn"],
    ["aboutDescription", "aboutDescription", "aboutDescriptionEn"],
    ["ctaTitle", "ctaTitle", "ctaTitleEn"],
    ["ctaSubtitle", "ctaSubtitle", "ctaSubtitleEn"],
    ["ctaButton", "ctaButton", "ctaButtonEn"],
    // Why Us
    ["why1Title", "why1Title", "why1TitleEn"],
    ["why1Desc", "why1Desc", "why1DescEn"],
    ["why2Title", "why2Title", "why2TitleEn"],
    ["why2Desc", "why2Desc", "why2DescEn"],
    ["why3Title", "why3Title", "why3TitleEn"],
    ["why3Desc", "why3Desc", "why3DescEn"],
    ["why4Title", "why4Title", "why4TitleEn"],
    ["why4Desc", "why4Desc", "why4DescEn"],
    ["why5Title", "why5Title", "why5TitleEn"],
    ["why5Desc", "why5Desc", "why5DescEn"],
    // Sections
    ["categoryTitle", "categoryTitle", "categoryTitleEn"],
    ["featuredTitle", "featuredTitle", "featuredTitleEn"],
    ["laris", "laris", "larisEn"],
    ["moreCategories", "moreCategories", "moreCategoriesEn"],
    ["aboutBadge", "aboutBadge", "aboutBadgeEn"],
    ["aboutCta", "aboutCta", "aboutCtaEn"],
    // Tentang Kami
    ["heroDesc", "heroDesc", "heroDescEn"],
    ["profileBadge", "profileBadge", "profileBadgeEn"],
    ["profileTitle", "profileTitle", "profileTitleEn"],
    ["profileDescription", "profileDescription", "profileDescriptionEn"],
    ["galleryTitle", "galleryTitle", "galleryTitleEn"],
    ["misiTitle", "misiTitle", "misiTitleEn"],
    ["misiDesc", "misiDesc", "misiDescEn"],
    ["valueTitle", "valueTitle", "valueTitleEn"],
    ["valueItems", "valueItems", "valueItemsEn"],
  ];

  for (const [key, idField, enField] of bilingualMap) {
    const val = data[key as keyof typeof data];
    if (val !== undefined) {
      updateData[isEn ? enField : idField] = val;
    }
  }

  await prisma.storeSetting.upsert({
    where: { id: existing?.id ?? "singleton" },
    update: updateData,
    create: { id: "singleton", storeName: "Duo Caesar", ...updateData },
  });
  revalidatePath(`/${locale}/cms/halaman-website`);
  revalidatePath(`/${locale}`);
  revalidatePath(`/${locale}/tentang-kami`);
  revalidatePath(`/${locale}/kontak`);
  revalidatePath(`/${locale}/faq`);
}