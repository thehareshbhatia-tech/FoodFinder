"use client";

import { useState, useRef } from "react";
import { MenuDish } from "@/types";

interface MenuScannerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MenuScanner({ isOpen, onClose }: MenuScannerProps) {
  const [dishes, setDishes] = useState<MenuDish[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPreview(URL.createObjectURL(file));
    setLoading(true);
    setError(null);
    setDishes([]);

    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await fetch("/api/scan-menu", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to scan menu");
      setDishes(data.dishes);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setDishes([]);
    setPreview(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-surface border-t border-border rounded-t-3xl max-h-[85vh] overflow-y-auto hide-scrollbar">
        <div className="sticky top-0 bg-surface z-10 p-4 border-b border-border">
          <div className="w-10 h-1 bg-border rounded-full mx-auto mb-3" />
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">📷 Menu Scanner</h2>
            <button onClick={onClose} className="text-text-muted hover:text-text text-2xl leading-none">
              ×
            </button>
          </div>
        </div>

        <div className="p-4 space-y-4">
          {!preview && (
            <div className="space-y-3">
              <p className="text-text-muted text-sm">
                Take a photo or upload an image of a menu to get instant dish recommendations.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    if (fileInputRef.current) {
                      fileInputRef.current.setAttribute("capture", "environment");
                      fileInputRef.current.click();
                    }
                  }}
                  className="flex-1 bg-primary hover:bg-primary-light text-white font-medium py-3 px-4 rounded-xl transition-colors"
                >
                  📸 Take Photo
                </button>
                <button
                  onClick={() => {
                    if (fileInputRef.current) {
                      fileInputRef.current.removeAttribute("capture");
                      fileInputRef.current.click();
                    }
                  }}
                  className="flex-1 bg-surface-light hover:bg-border text-text font-medium py-3 px-4 rounded-xl transition-colors border border-border"
                >
                  📁 Upload
                </button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          )}

          {preview && (
            <div className="relative">
              <img
                src={preview}
                alt="Menu preview"
                className="w-full rounded-xl border border-border max-h-48 object-cover"
              />
              {!loading && (
                <button
                  onClick={reset}
                  className="absolute top-2 right-2 bg-black/60 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm"
                >
                  ×
                </button>
              )}
            </div>
          )}

          {loading && (
            <div className="text-center py-6">
              <div className="inline-block w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mb-3" />
              <p className="text-text-muted text-sm">Analyzing menu with AI...</p>
            </div>
          )}

          {error && (
            <div className="bg-skip/10 border border-skip/30 rounded-xl p-3 text-skip text-sm">
              {error}
            </div>
          )}

          {dishes.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold text-primary">🏆 Top Picks from This Menu</h3>
              {dishes.map((dish) => (
                <div
                  key={dish.rank}
                  className="bg-surface-light border border-border rounded-xl p-4"
                >
                  <div className="flex items-start gap-3">
                    <span className="text-xl font-bold text-primary shrink-0">
                      #{dish.rank}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold">{dish.dish}</h4>
                        {dish.price && (
                          <span className="text-text-muted text-sm">{dish.price}</span>
                        )}
                      </div>
                      <p className="text-text-muted text-sm mt-1">{dish.reason}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
