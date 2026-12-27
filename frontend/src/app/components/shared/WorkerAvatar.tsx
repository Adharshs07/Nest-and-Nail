"use client";

import React, { useEffect, useState } from "react";
import {
  DEFAULT_WORKER_AVATAR,
  resolveWorkerAvatarUrl,
} from "@/lib/format";
import { cn } from "@/lib/utils";

export type WorkerAvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

export interface WorkerAvatarProps {
  profileImageUrl?: string | null;
  profilePictureUrl?: string | null;
  name?: string;
  size?: WorkerAvatarSize;
  shape?: "circle" | "rounded";
  isOnline?: boolean;
  showOnlineIndicator?: boolean;
  className?: string;
  imgClassName?: string;
}

const sizeClasses: Record<WorkerAvatarSize, { box: string; dot: string }> = {
  xs: { box: "w-8 h-8", dot: "w-2.5 h-2.5 border-[1.5px]" },
  sm: { box: "w-10 h-10", dot: "w-3 h-3 border-2" },
  md: { box: "w-12 h-12", dot: "w-3.5 h-3.5 border-2" },
  lg: { box: "w-16 h-16", dot: "w-4 h-4 border-2" },
  xl: { box: "w-24 h-24", dot: "w-5 h-5 border-[3px]" },
  "2xl": { box: "w-28 h-28", dot: "w-6 h-6 border-[3px]" },
};

/**
 * Universal worker avatar component.
 * Resolves profileImageUrl -> profilePictureUrl -> /images/default-worker-avatar.svg.
 * Guarantees no broken image icon, no initial-based fallback for workers, and no infinite error loops.
 */
export function WorkerAvatar({
  profileImageUrl,
  profilePictureUrl,
  name = "Worker",
  size = "md",
  shape = "rounded",
  isOnline,
  showOnlineIndicator = false,
  className,
  imgClassName,
}: WorkerAvatarProps) {
  const resolved = resolveWorkerAvatarUrl({ profileImageUrl, profilePictureUrl });
  const [src, setSrc] = useState<string>(resolved);
  const [usedFallback, setUsedFallback] = useState<boolean>(
    resolved === DEFAULT_WORKER_AVATAR
  );

  useEffect(() => {
    const next = resolveWorkerAvatarUrl({ profileImageUrl, profilePictureUrl });
    setSrc(next);
    setUsedFallback(next === DEFAULT_WORKER_AVATAR);
  }, [profileImageUrl, profilePictureUrl]);

  const handleError = () => {
    if (!usedFallback) {
      setUsedFallback(true);
      setSrc(DEFAULT_WORKER_AVATAR);
    }
  };

  const s = sizeClasses[size];
  const radiusClass = shape === "circle" ? "rounded-full" : "rounded-2xl";

  return (
    <div className={cn("relative inline-flex shrink-0", s.box, className)}>
      <div
        className={cn(
          "w-full h-full overflow-hidden bg-[#E8EFE9] border border-[#E3E7E2]",
          radiusClass
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={name}
          onError={handleError}
          className={cn("w-full h-full object-cover object-center", imgClassName)}
          loading="lazy"
        />
      </div>

      {showOnlineIndicator && isOnline !== undefined && (
        <span
          title={isOnline ? "Online now" : "Offline"}
          aria-label={isOnline ? "Online now" : "Offline"}
          className={cn(
            "absolute -bottom-0.5 -right-0.5 rounded-full border-white",
            s.dot,
            isOnline ? "bg-[#2D6A4F]" : "bg-[#9AA69E]"
          )}
        />
      )}
    </div>
  );
}

export default WorkerAvatar;
