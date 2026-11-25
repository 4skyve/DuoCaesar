"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/pos/PageHeader";
import {
  MessagesSquare,
  PlusCircle,
  Trash2,
  Edit2,
  Check,
  X,
  Languages,
} from "lucide-react";

type FAQ = {
  id: string;
  question: string;
  questionEn?: string | null;
  answer: string;
  answerEn?: string | null;
  order: number;
  isActive: boolean;
  categoryId: string;
};

type Category = {
  id: string;
  name: string;
  nameEn?: string | null;
  order: number;
  faqs: FAQ[];
};

export default function FAQClient({ locale }: { locale: string }) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState<"id" | "en">("id");
  const [searchTerm, setSearchTerm] = useState("");

  // Modal State
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [categoryForm, setCategoryForm] = useState({ name: "", nameEn: "" });

  const [isFaqModalOpen, setIsFaqModalOpen] = useState(false);
  const [faqForm, setFaqForm] = useState({
    id: "",
    categoryId: "",
    question: "",
    questionEn: "",
    answer: "",
    answerEn: "",
    isActive: true,
  });

  useEffect(() => {
    fetchFAQ();
  }, []);

  const fetchFAQ = async () => {
    try {
      const res = await fetch("/api/faq");
      const faqs = await res.json();
      const catRes = await fetch("/api/faq/categories");
      const cats = await catRes.json();

      // Group faqs by categories
      const formatted = cats.map((cat: any) => ({
        ...cat,
        faqs: faqs.filter((f: any) => f.categoryId === cat.id),
      }));
      setCategories(formatted);
    } catch (error) {
      console.error("Failed to load FAQ:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch("/api/faq/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(categoryForm),
      });
      setIsCategoryModalOpen(false);
      setCategoryForm({ name: "", nameEn: "" });
      fetchFAQ();
      router.refresh();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm("Hapus kategori beserta semua FAQ di dalamnya?")) return;
    try {
      await fetch(`/api/faq/categories/${id}`, { method: "DELETE" });
      fetchFAQ();
      router.refresh();
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenFaqModal = (categoryId: string, faq?: FAQ) => {
    if (faq) {
      setFaqForm({
        id: faq.id,
        categoryId: faq.categoryId,
        question: faq.question || "",
        questionEn: faq.questionEn || "",
        answer: faq.answer || "",
        answerEn: faq.answerEn || "",
        isActive: faq.isActive,
      });
    } else {
      setFaqForm({
        id: "",
        categoryId,
        question: "",
        questionEn: "",
        answer: "",
        answerEn: "",
        isActive: true,
      });
    }
    setIsFaqModalOpen(true);
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (faqForm.id) {
        await fetch(`/api/faq/${faqForm.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(faqForm),
        });
      } else {
        await fetch("/api/faq", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(faqForm),
        });
      }
      setIsFaqModalOpen(false);
      fetchFAQ();
      router.refresh();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteFaq = async (id: string) => {
    if (!confirm("Hapus pertanyaan FAQ ini?")) return;
    try {
      await fetch(`/api/faq/${id}`, { method: "DELETE" });
      fetchFAQ();
      router.refresh();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-4 md:p-6 min-w-0">
      <div className="max-w-6xl mx-auto flex flex-col gap-6 min-w-0">
        <PageHeader
          title="Editor FAQ"
          subtitle="Kelola kategori dan pertanyaan FAQ website katalog Duo Caesar secara bilingual (ID/EN)"
          icon={<MessagesSquare className="w-5 h-5" />}
          action={
            <div className="flex items-center gap-2">
              <button
                className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-neutral-600 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors"
                onClick={() => setLang(lang === "id" ? "en" : "id")}
              >
                <Languages className="w-4 h-4" />
                {lang === "id" ? "English" : "Indonesia"}
              </button>
              <button
                onClick={() => setIsCategoryModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1e293b] hover:bg-slate-800 text-white text-sm font-medium shadow transition-all"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Tambah Kategori FAQ</span>
              </button>
            </div>
          }
        />

        {loading ? (
          <div className="text-center py-12 text-neutral-500">Memuat data FAQ...</div>
        ) : (
          <div className="space-y-6">
            {categories.map((cat) => (
              <div key={cat.id} className="bg-white border border-neutral-200 rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <div>
                    <h3 className="font-bold text-neutral-900 text-base">
                      {lang === "id" ? cat.name : (cat.nameEn || cat.name)}
                    </h3>
                    <span className="text-xs text-neutral-500">{cat.faqs.length} Pertanyaan</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenFaqModal(cat.id)}
                      className="px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors flex items-center gap-1"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      Tambah Pertanyaan
                    </button>
                    <button
                      onClick={() => handleDeleteCategory(cat.id)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-md transition-colors"
                      title="Hapus Kategori"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {cat.faqs.length === 0 ? (
                    <p className="text-sm text-neutral-400 italic">Belum ada pertanyaan di kategori ini.</p>
                  ) : (
                    cat.faqs.map((faq) => {
                      const qText = lang === "id" ? faq.question : (faq.questionEn || faq.question);
                      const aText = lang === "id" ? faq.answer : (faq.answerEn || faq.answer);
                      return (
                        <div key={faq.id} className="border border-neutral-200 rounded-lg p-4 bg-neutral-50/50 flex items-start justify-between gap-4">
                          <div className="space-y-1">
                            <h4 className="font-semibold text-neutral-900 text-sm">{qText}</h4>
                            <p className="text-xs text-neutral-600">{aText}</p>
                            <span className={`inline-block px-2 py-0.5 text-[10px] rounded font-medium ${faq.isActive ? "bg-green-50 text-green-700" : "bg-neutral-200 text-neutral-700"}`}>
                              {faq.isActive ? "Aktif" : "Draft"}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={() => handleOpenFaqModal(cat.id, faq)}
                              className="p-1.5 text-neutral-600 hover:bg-neutral-200 rounded-md"
                              title="Edit"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteFaq(faq.id)}
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded-md"
                              title="Hapus"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal Category */}
        {isCategoryModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 shadow-lg">
              <div className="flex justify-between items-center border-b pb-3">
                <h3 className="font-bold text-neutral-900">Tambah Kategori FAQ</h3>
                <button onClick={() => setIsCategoryModalOpen(false)}><X className="w-5 h-5 text-neutral-500" /></button>
              </div>
              <form onSubmit={handleSaveCategory} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-neutral-700 block mb-1">Nama Kategori (ID)</label>
                  <input
                    type="text"
                    required
                    value={categoryForm.name}
                    onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-neutral-700 block mb-1">Category Name (EN)</label>
                  <input
                    type="text"
                    value={categoryForm.nameEn}
                    onChange={(e) => setCategoryForm({ ...categoryForm, nameEn: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setIsCategoryModalOpen(false)} className="px-4 py-2 bg-neutral-100 text-sm rounded-lg font-medium">Batal</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg font-medium">Simpan</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal FAQ */}
        {isFaqModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-lg w-full p-6 space-y-4 shadow-lg max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center border-b pb-3">
                <h3 className="font-bold text-neutral-900">{faqForm.id ? "Edit FAQ" : "Tambah FAQ"}</h3>
                <button onClick={() => setIsFaqModalOpen(false)}><X className="w-5 h-5 text-neutral-500" /></button>
              </div>
              <form onSubmit={handleSaveFaq} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-neutral-700 block mb-1">Pertanyaan (ID)</label>
                  <input
                    type="text"
                    required
                    value={faqForm.question}
                    onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-neutral-700 block mb-1">Question (EN)</label>
                  <input
                    type="text"
                    value={faqForm.questionEn}
                    onChange={(e) => setFaqForm({ ...faqForm, questionEn: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-neutral-700 block mb-1">Jawaban (ID)</label>
                  <textarea
                    rows={3}
                    required
                    value={faqForm.answer}
                    onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-neutral-700 block mb-1">Answer (EN)</label>
                  <textarea
                    rows={3}
                    value={faqForm.answerEn}
                    onChange={(e) => setFaqForm({ ...faqForm, answerEn: e.target.value })}
                    className="w-full px-3.5 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={faqForm.isActive}
                    onChange={(e) => setFaqForm({ ...faqForm, isActive: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded border-neutral-300"
                  />
                  <label htmlFor="isActive" className="text-xs font-semibold text-neutral-700">Aktif / Publikasikan</label>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setIsFaqModalOpen(false)} className="px-4 py-2 bg-neutral-100 text-sm rounded-lg font-medium">Batal</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg font-medium">Simpan</button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}