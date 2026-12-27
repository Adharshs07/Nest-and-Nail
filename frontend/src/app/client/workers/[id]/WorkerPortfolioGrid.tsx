"use client";

import React, { useState } from "react";
import { ImagePreviewModal } from "@/app/components/shared/ImagePreviewModal";

interface WorkerPortfolioGridProps {
  photos: string[];
  workerName: string;
}

export function WorkerPortfolioGrid({
  photos,
  workerName,
}: WorkerPortfolioGridProps) {
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);

  if (photos.length === 0) return null;

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {photos.map((src, idx) => (
          <button
            key={`${src}-${idx}`}
            type="button"
            onClick={() => setPreviewIndex(idx)}
            aria-label={`Preview work photo ${idx + 1} by ${workerName}`}
            className="group relative aspect-square rounded-xl overflow-hidden bg-[#E8EFE9] border border-[#E3E7E2] hover:border-[#0F291E] transition-colors cursor-pointer"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={`${workerName} work example ${idx + 1}`}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </button>
        ))}
      </div>

      {previewIndex !== null && (
        <ImagePreviewModal
          images={photos}
          activeIndex={previewIndex}
          title={`${workerName} — Work portfolio`}
          onClose={() => setPreviewIndex(null)}
          onChangeIndex={setPreviewIndex}
        />
      )}
    </>
  );
}

export default WorkerPortfolioGrid;
