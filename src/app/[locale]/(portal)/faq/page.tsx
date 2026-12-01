"use client";

import { useState, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { AnimateOnScroll } from "@/components/animate-on-scroll";

type FAQItem = {
  question: string;
  answer: string;
};

function FAQCard({
  item,
  index,
  openIndex,
  setOpenIndex,
}: {
  item: FAQItem;
  index: number;
  openIndex: number | null;
  setOpenIndex: (index: number | null) => void;
}) {
  const isOpen = openIndex === index;

  return (
    <div
      className={`overflow-hidden rounded-xl bg-white transition-all duration-300 hover:shadow-sm ${
        isOpen ? "shadow-md" : "shadow-none"
      }`}
    >
      <button
        type="button"
        onClick={() => setOpenIndex(isOpen ? null : index)}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors duration-200 hover:bg-black/[0.015] sm:px-6 sm:py-[17px]"
      >
        <span className="text-[12px] font-semibold text-[#182235] sm:text-[13px]">
          {item.question}
        </span>

        <span
          className={`flex h-5 w-5 shrink-0 items-center justify-center text-[22px] font-normal text-[#0E2F55] transition-transform duration-300 ${
            isOpen ? "rotate-45" : "rotate-0"
          }`}
        >
          +
        </span>
      </button>

      <div
        className={`grid transition-all duration-300 ${
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <p className="px-5 pb-5 text-[11px] leading-5 text-[#687182] sm:px-6 sm:text-xs">
            {item.answer}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function FAQPage() {
  const t = useTranslations("faq");
  const locale = useLocale();
  const [openGeneral, setOpenGeneral] = useState<number | null>(null);
  const [openProduct, setOpenProduct] = useState<number | null>(null);
  const [openOthers, setOpenOthers] = useState<Record<string, number | null>>({});

  const [categories, setCategories] = useState<any[]>([]);
  useEffect(() => {
    fetch("/api/faq/categories?all=true").then((r) => r.json()).then(setCategories);
  }, []);

  const en = locale === "en";
  const text = (idVal: string | null | undefined, enVal: string | null | undefined, fallback: string) => (en ? enVal : idVal) || fallback;

  const categoryMap = categories.length ? categories : [
    { id: "general", name: t("generalTitle"), nameEn: t("generalTitle"), faqs: [] },
    { id: "product", name: t("productTitle"), nameEn: t("productTitle"), faqs: [] },
  ];

  const generalCategory = categoryMap.find((c) => c.id === "general" || c.id === "faqcat_general" || c.name === t("generalTitle")) ?? categoryMap[0];
  const productCategory = categoryMap.find((c) => c.id === "faqcat_product" || c.name === t("productTitle")) ?? categoryMap[1];

  const generalFAQs: FAQItem[] = (generalCategory?.faqs ?? []).filter((q: any) => q.isActive).map((q: any, i: number) => ({
    question: text(q.question, q.questionEn, ""),
    answer: text(q.answer, q.answerEn, ""),
  }));

  const productFAQs: FAQItem[] = (productCategory?.faqs ?? []).filter((q: any) => q.isActive).map((q: any, i: number) => ({
    question: text(q.question, q.questionEn, ""),
    answer: text(q.answer, q.answerEn, ""),
  }));

  const otherCategories = categoryMap.filter(c => c.id !== generalCategory?.id && c.id !== productCategory?.id);

  return (
    <main className="bg-[#EEF3FF]">

      {/*  HERO FAQ*/}
      <section className="mx-auto max-w-[1200px] px-5 pt-8 sm:pt-12 md:px-6 md:pt-11 lg:px-0">

        <AnimateOnScroll y={16}>
          <div className="flex min-h-[220px] items-center justify-center rounded-[20px] bg-[#1F416B] px-6 py-10 text-center sm:min-h-[270px] sm:rounded-[24px] sm:py-12 md:min-h-[285px]">

            <div className="mx-auto max-w-[760px] text-white">

              <h1 className="text-[clamp(1.5rem,5vw,2.5rem)] font-bold leading-[1.2] tracking-tight">
                {t("title")}
              </h1>

              <p className="mx-auto mt-3 max-w-[680px] text-[13px] leading-6 text-white/90 sm:mt-4 sm:text-sm md:text-[15px]">
                {t("subtitle")}
              </p>

            </div>

          </div>
        </AnimateOnScroll>
      </section>


      {/* FAQ UMUM */}
      <section className="mx-auto max-w-[1200px] px-5 py-12 sm:py-16 md:px-6 md:py-20 lg:px-0">

        <AnimateOnScroll>
          <h2 className="text-center text-xl font-bold text-[#182235] sm:text-2xl md:text-[28px] lg:text-[30px]">
            {text(generalCategory?.name, generalCategory?.nameEn, t("generalTitle"))}
          </h2>
        </AnimateOnScroll>

        <div className="mt-7 grid grid-cols-1 gap-3.5 sm:mt-8 sm:gap-4 md:grid-cols-2">

          {/* LEFT */}
          <div className="space-y-3.5 sm:space-y-4">
            {generalFAQs.slice(0, Math.ceil(generalFAQs.length / 2)).map((item, index) => (
              <AnimateOnScroll key={`${item.question}-${index}`} delay={index * 80} y={16}>
                <FAQCard
                  item={item}
                  index={index}
                  openIndex={openGeneral}
                  setOpenIndex={setOpenGeneral}
                />
              </AnimateOnScroll>
            ))}
          </div>

          {/* RIGHT */}
          <div className="space-y-3.5 sm:space-y-4">
            {generalFAQs.slice(Math.ceil(generalFAQs.length / 2)).map((item, index) => (
              <AnimateOnScroll key={`${item.question}-${index}`} delay={80 + index * 80} y={16}>
                <FAQCard
                  item={item}
                  index={index + Math.ceil(generalFAQs.length / 2)}
                  openIndex={openGeneral}
                  setOpenIndex={setOpenGeneral}
                />
              </AnimateOnScroll>
            ))}
          </div>

        </div>
      </section>


      {/* DIVIDER  */}
      <div className="mx-auto max-w-[1200px] px-5 md:px-6 lg:px-0">
        <div className="h-px bg-[#DCE3F0]" />
      </div>


      {/* FAQ PRODUK & LAYANAN */}
      <section className="mx-auto max-w-[1200px] px-5 py-12 pb-14 sm:py-14 sm:pb-16 md:px-6 md:py-16 md:pb-20 lg:px-0">

        <AnimateOnScroll>
          <h2 className="text-center text-xl font-bold text-[#182235] sm:text-2xl md:text-[28px] lg:text-[30px]">
            {text(productCategory?.name, productCategory?.nameEn, t("productTitle"))}
          </h2>
        </AnimateOnScroll>

        <div className="mt-7 grid grid-cols-1 gap-3.5 sm:mt-8 sm:gap-4 md:grid-cols-2">

          {/* LEFT */}
          <div className="space-y-3.5 sm:space-y-4">
            {productFAQs.slice(0, Math.ceil(productFAQs.length / 2)).map((item, index) => (
              <AnimateOnScroll key={`${item.question}-${index}`} delay={index * 80} y={16}>
                <FAQCard
                  item={item}
                  index={index}
                  openIndex={openProduct}
                  setOpenIndex={setOpenProduct}
                />
              </AnimateOnScroll>
            ))}
          </div>

          {/* RIGHT */}
          <div className="space-y-3.5 sm:space-y-4">
            {productFAQs.slice(Math.ceil(productFAQs.length / 2)).map((item, index) => (
              <AnimateOnScroll key={`${item.question}-${index}`} delay={80 + index * 80} y={16}>
                <FAQCard
                  item={item}
                  index={index + Math.ceil(productFAQs.length / 2)}
                  openIndex={openProduct}
                  setOpenIndex={setOpenProduct}
                />
              </AnimateOnScroll>
            ))}
          </div>

        </div>
      </section>

      {otherCategories.map((category) => {
        const items = (category.faqs ?? []).filter((q: any) => q.isActive).map((q: any) => ({
          question: text(q.question, q.questionEn, ""),
          answer: text(q.answer, q.answerEn, ""),
        }));
        return (
          <div key={category.id}>
            <div className="mx-auto max-w-[1200px] px-5 md:px-6 lg:px-0"><div className="h-px bg-[#DCE3F0]" /></div>
            <section className="mx-auto max-w-[1200px] px-5 py-12 sm:py-16 md:px-6 md:py-20 lg:px-0">
              <AnimateOnScroll>
                <h2 className="text-center text-xl font-bold text-[#182235] sm:text-2xl md:text-[28px] lg:text-[30px]">
                  {text(category.name, category.nameEn, "")}
                </h2>
              </AnimateOnScroll>
              <div className="mt-7 grid grid-cols-1 gap-3.5 sm:mt-8 sm:gap-4 md:grid-cols-2">
                <div className="space-y-3.5 sm:space-y-4">
                  {items.slice(0, Math.ceil(items.length / 2)).map((item: FAQItem, index: number) => (
                    <AnimateOnScroll key={`${category.id}-L-${index}`} delay={index * 80} y={16}>
                      <FAQCard item={item} index={index} openIndex={(openOthers[category.id] as number | null) ?? null} setOpenIndex={(i) => setOpenOthers(prev => ({ ...prev, [category.id]: i }))} />
                    </AnimateOnScroll>
                  ))}
                </div>
                <div className="space-y-3.5 sm:space-y-4">
                  {items.slice(Math.ceil(items.length / 2)).map((item: FAQItem, index: number) => (
                    <AnimateOnScroll key={`${category.id}-R-${index}`} delay={80 + index * 80} y={16}>
                      <FAQCard item={item} index={index} openIndex={(openOthers[category.id] as number | null) ?? null} setOpenIndex={(i) => setOpenOthers(prev => ({ ...prev, [category.id]: i }))} />
                    </AnimateOnScroll>
                  ))}
                </div>
              </div>
            </section>
          </div>
        );
      })}

    </main>
  );
}