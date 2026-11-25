"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Upload, X, Check, AlertCircle } from "lucide-react";

export default function MediaLibraryClient({
  locale,
  initialMedia,
}: {
  locale: string;
  initialMedia: any[];
}) {
  const router = useRouter();
  const [media, setMedia] = useState(initialMedia);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories = [
    "All Media",
    "Hero Beranda",
    "Section Beranda",
    "Hero Tentang Kami",
    "Galeri Fasilitas",
    "Section Tentang Kami",
    "Logo",
    "Footer",
  ];

  const filteredMedia = media.filter((m) => {
    const matchesSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || m.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setUploadError("Only image files are allowed");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setUploadError("File too large (max 10MB)");
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data.success) {
        await fetch("/api/media", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: file.name,
            url: data.url,
            alt: file.name.replace(/\.[^/.]+$/, ""),
            category: selectedCategory || "Uncategorized",
            format: file.type,
            size: data.size,
          }),
        });
        const newMedia = {
          id: crypto.randomUUID(),
          name: file.name,
          url: data.url,
          alt: file.name.replace(/\.[^/.]+$/, ""),
          category: selectedCategory || "Uncategorized",
          format: file.type,
          size: data.size,
          dimensions: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        setMedia((prev) => [newMedia, ...prev]);
        router.refresh();
      } else {
        setUploadError(data.error || "Upload failed");
      }
    } catch (error) {
      setUploadError("Upload failed");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDelete = async (id: string, url: string) => {
    if (!deleteConfirm || deleteConfirm !== id) {
      setDeleteConfirm(id);
      return;
    }

    try {
      const res = await fetch(`/api/media/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setMedia((prev) => prev.filter((m) => m.id !== id));
        router.refresh();
      } else {
        const data = await res.json().catch(() => ({}));
        setUploadError(data.error || "Gagal menghapus media.");
      }
    } catch (error) {
      console.error("Delete failed:", error);
    } finally {
      setDeleteConfirm(null);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-4">
      {/* Search & Filter */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Search media..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Categories</option>
          {categories.slice(1).map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Upload Button */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          <Upload className="w-4 h-4" />
          {isUploading ? "Uploading..." : "Upload Media"}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        {uploadError && (
          <div className="flex items-center gap-2 text-red-600 text-sm">
            <AlertCircle className="w-4 h-4" />
            {uploadError}
          </div>
        )}
      </div>

      {/* Media Grid */}
      {filteredMedia.length === 0 ? (
        <div className="text-center py-8 text-neutral-500">
          No media found
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredMedia.map((item) => (
            <div
              key={item.id}
              className="group relative border border-neutral-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="aspect-square bg-neutral-100">
                <img
                  src={item.url}
                  alt={item.alt || item.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3">
                <div className="text-xs font-medium text-neutral-900 truncate">
                  {item.name}
                </div>
                <div className="text-[10px] text-neutral-500 mt-0.5">
                  {item.category} • {item.format?.split("/").pop()?.toUpperCase() || "Image"} •{" "}
                  {item.size ? formatFileSize(item.size) : "-"}
                </div>
              </div>
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleDelete(item.id, item.url)}
                  className="p-1.5 bg-white/90 hover:bg-red-100 rounded-full shadow-sm"
                >
                  {deleteConfirm === item.id ? (
                    <span className="text-[10px] font-bold text-red-600">Sure?</span>
                  ) : (
                    <X className="w-3 h-3 text-neutral-700" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}