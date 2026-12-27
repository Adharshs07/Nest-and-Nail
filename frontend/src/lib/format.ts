import { Address } from "@/shared/types/addressType";

export const DEFAULT_WORKER_AVATAR = "/images/default-worker-avatar.svg";
const S3_BASE_URL = "https://nestnail-storage-2026.s3.ap-south-1.amazonaws.com";

/**
 * Resolve any stored media/profile path to a usable URL.
 * Returns null if missing or invalid.
 */
export function resolveMediaUrl(url?: string | null): string | null {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }
  if (!trimmed.startsWith("/")) {
    return `${S3_BASE_URL}/${trimmed}`;
  }
  // Relative path starting with /images/ is a local public asset
  if (trimmed.startsWith("/images/")) {
    return trimmed;
  }
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
  return `${baseUrl}/${trimmed.replace(/^\//, "")}`;
}

/**
 * Resolve a worker profile image with deterministic fallback:
 * 1. profileImageUrl
 * 2. profilePictureUrl
 * 3. Shared default worker avatar
 */
export function resolveWorkerAvatarUrl(source?: {
  profileImageUrl?: string | null;
  profilePictureUrl?: string | null;
} | null): string {
  if (!source) return DEFAULT_WORKER_AVATAR;
  const primary = resolveMediaUrl(source.profileImageUrl);
  if (primary) return primary;
  const secondary = resolveMediaUrl(source.profilePictureUrl);
  if (secondary) return secondary;
  return DEFAULT_WORKER_AVATAR;
}

/**
 * Format geographical distance given in meters.
 * - Below 1000m: "450 m away"
 * - At or above 1000m: "2.4 km away"
 * - Returns null if invalid/missing
 */
export function formatDistance(
  meters?: number | null,
  includeSuffix = true
): string | null {
  if (meters === null || meters === undefined || Number.isNaN(meters) || meters < 0) {
    return null;
  }
  const suffix = includeSuffix ? " away" : "";
  if (meters === 0) {
    return `0 m${suffix}`;
  }
  if (meters < 1000) {
    return `${Math.round(meters)} m${suffix}`;
  }
  const km = meters / 1000;
  return `${km.toFixed(1)} km${suffix}`;
}

/**
 * Format Indian Rupee currency cleanly (e.g., ₹500, ₹1,500, ₹1,25,000).
 */
export function formatCurrency(
  amount?: number | null,
  options?: { decimals?: number; showSign?: "CREDIT" | "DEBIT" }
): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return "—";
  }
  const decimals = options?.decimals ?? (Number.isInteger(amount) ? 0 : 2);
  const formatted = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Math.abs(amount));

  if (options?.showSign === "CREDIT") return `+${formatted}`;
  if (options?.showSign === "DEBIT") return `-${formatted}`;
  return formatted;
}

/**
 * Extract only general locality (city/state) — never exposes exact street address or private coordinates.
 */
export function getGeneralLocality(addresses?: Address[] | null): string | null {
  if (!addresses || addresses.length === 0) return null;
  const addr = addresses.find((a) => a.isDefault) || addresses[0];
  if (!addr) return null;
  const parts = [addr.city, addr.state].filter(
    (p): p is string => typeof p === "string" && p.trim().length > 0
  );
  if (parts.length > 0) return parts.join(", ");
  return addr.country?.trim() || null;
}

/**
 * Format date consistently (e.g. "27 Dec 2026").
 */
export function formatShortDate(dateInput?: string | Date | null): string {
  if (!dateInput) return "—";
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

/**
 * Format date + time (e.g. "27 Dec 2026, 2:30 PM").
 */
export function formatDateTime(dateInput?: string | Date | null): string {
  if (!dateInput) return "—";
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

/**
 * Format member since date (e.g. "May 2025").
 */
export function formatMemberSince(dateInput?: string | Date | null): string | null {
  if (!dateInput) return null;
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("en-IN", {
    month: "short",
    year: "numeric",
  }).format(d);
}

/**
 * Format elapsed call seconds as MM:SS or HH:MM:SS.
 */
export function formatCallDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

/**
 * Produce a calendar-friendly relative day label ("Today", "Tomorrow", or formatted date).
 */
export function getRelativeDayLabel(dateInput?: string | Date | null): string {
  if (!dateInput) return "—";
  const target = new Date(dateInput);
  if (Number.isNaN(target.getTime())) return "—";

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTarget = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  const diffDays = Math.round((startOfTarget.getTime() - startOfToday.getTime()) / 86400000);

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Tomorrow";
  if (diffDays === -1) return "Yesterday";
  return formatShortDate(target);
}

/**
 * Extract calendar badge pieces (month short + day number + weekday).
 */
export function getCalendarParts(dateInput?: string | Date | null): {
  month: string;
  day: string;
  weekday: string;
} {
  if (!dateInput) return { month: "—", day: "—", weekday: "" };
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return { month: "—", day: "—", weekday: "" };
  return {
    month: new Intl.DateTimeFormat("en-IN", { month: "short" }).format(d),
    day: String(d.getDate()),
    weekday: new Intl.DateTimeFormat("en-IN", { weekday: "short" }).format(d),
  };
}

/**
 * Format category slugs like "HOME_CLEANING" -> "Home Cleaning".
 */
export function formatLabel(raw?: string | null): string {
  if (!raw) return "";
  return raw
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
