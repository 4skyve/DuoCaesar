import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function FAQClient({ faqs }: { faqs: { id: string; question: string; answer: string }[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const FAQCard = ({ item, index }: { item: any; index: number }) => {
    const isOpen = openIndex === index;
    return (
      <div
        className={`overflow-hidden rounded-xl bg-white transition-all duration-300 hover:shadow-sm ${isOpen ? "shadow-md" : "shadow-none"}`}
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
          className={`grid transition-all duration-300 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
        >
          <div className="overflow-hidden">
            <p className="px-5 pb-5 text-[11px] leading-5 text-[#687182] sm:px-6 sm:text-xs">
              {item.answer}
            </p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 gap-3.5 sm:gap-4 md:grid-cols-2">
      <div className="space-y-3.5 sm:space-y-4">
        {faqs.slice(0, 2).map((item, index) => (
          <FAQCard key={`${item.id}-${index}`} item={item} index={index} />
        ))}
      </div>

      <div className="space-y-3.5 sm:space-y-4">
        {faqs.slice(2, 4).map((item, index) => (
          <FAQCard key={`${item.id}-${index + 2}`} item={item} index={index + 2} />
        ))}
      </div>
    </div>
  );
}