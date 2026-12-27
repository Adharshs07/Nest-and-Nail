"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

export interface ImagePreviewModalProps {
  images: string[];
  activeIndex: number;
  title?: string;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export function ImagePreviewModal({
  images,
  activeIndex,
  title = "Work photo",
  onClose,
  onChangeIndex,
}: ImagePreviewModalProps) {
  const count = images.length;
  const current = images[activeIndex];

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && count > 1) {
        onChangeIndex((activeIndex - 1 + count) % count);
      }
      if (e.key === "ArrowRight" && count > 1) {
        onChangeIndex((activeIndex + 1) % count);
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [activeIndex, count, onChangeIndex, onClose]);

  if (!current || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex flex-col bg-[#0A130F]/92 backdrop-blur-sm p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} preview`}
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between text-white mb-4 max-w-5xl w-full mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="font-heading text-[15px] font-medium truncate">{title}</p>
          <p className="text-[12.5px] text-white/60 tabular-nums">
            {activeIndex + 1} of {count}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" strokeWidth={1.75} />
        </button>
      </div>

      {/* Main Image Stage */}
      <div
        className="relative flex-1 flex items-center justify-center max-w-5xl w-full mx-auto min-h-0"
        onClick={(e) => e.stopPropagation()}
      >
        {count > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex - 1 + count) % count)}
            aria-label="Previous photo"
            className="absolute left-2 sm:left-4 z-10 p-2.5 rounded-full bg-[#0F291E]/75 hover:bg-[#0F291E] border border-white/15 text-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" strokeWidth={1.75} />
          </button>
        )}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current}
          alt={`${title} ${activeIndex + 1}`}
          className="max-h-full max-w-full object-contain rounded-xl border border-white/10 shadow-2xl"
        />

        {count > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex + 1) % count)}
            aria-label="Next photo"
            className="absolute right-2 sm:right-4 z-10 p-2.5 rounded-full bg-[#0F291E]/75 hover:bg-[#0F291E] border border-white/15 text-white transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" strokeWidth={1.75} />
          </button>
        )}
      </div>

      {/* Thumbnail Strip */}
      {count > 1 && (
        <div
          className="mt-4 flex items-center justify-center gap-2 overflow-x-auto pb-1 max-w-5xl w-full mx-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {images.map((url, idx) => (
            <button
              key={`${url}-${idx}`}
              type="button"
              onClick={() => onChangeIndex(idx)}
              aria-label={`View photo ${idx + 1}`}
              className={`relative w-14 h-14 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                idx === activeIndex
                  ? "border-[#B89B72] opacity-100"
                  : "border-transparent opacity-55 hover:opacity-85"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>,
    document.body
  );
}

export default ImagePreviewModal;
