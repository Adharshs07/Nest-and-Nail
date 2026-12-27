import React from "react";
import {
  CheckCircle2,
  Clock,
  XCircle,
  Activity,
  Calendar,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";

type BadgeTone =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "indigo"
  | "emerald"
  | "neutral";

interface StatusConfig {
  label: string;
  tone: BadgeTone;
  icon?: React.ElementType;
}

const STATUS_MAP: Record<string, StatusConfig> = {
  COMPLETED: { label: "Completed", tone: "success", icon: CheckCircle2 },
  SUCCESS: { label: "Paid", tone: "success", icon: CheckCircle2 },
  PAID: { label: "Paid", tone: "success", icon: CheckCircle2 },
  ACTIVE: { label: "Active", tone: "success", icon: CheckCircle2 },

  VERIFIED: { label: "Verified", tone: "emerald", icon: ShieldCheck },
  ONLINE: { label: "Online", tone: "emerald" },

  PENDING: { label: "Pending", tone: "warning", icon: Clock },
  OPEN: { label: "Open", tone: "warning", icon: Clock },
  PARTIAL: { label: "Partial", tone: "warning", icon: AlertCircle },

  IN_PROGRESS: { label: "In Progress", tone: "info", icon: Activity },
  ONGOING: { label: "Ongoing", tone: "info", icon: Activity },

  CONFIRMED: { label: "Confirmed", tone: "indigo", icon: Calendar },
  SCHEDULED: { label: "Scheduled", tone: "indigo", icon: Calendar },

  CANCELLED: { label: "Cancelled", tone: "danger", icon: XCircle },
  CANCELLED_BY_CLIENT: { label: "Cancelled", tone: "danger", icon: XCircle },
  CANCELLED_BY_WORKER: { label: "Cancelled", tone: "danger", icon: XCircle },
  REJECTED: { label: "Rejected", tone: "danger", icon: XCircle },
  FAILED: { label: "Failed", tone: "danger", icon: XCircle },
  EXPIRED: { label: "Expired", tone: "danger", icon: XCircle },
  BLOCKED: { label: "Blocked", tone: "danger", icon: XCircle },

  REFUNDED: { label: "Refunded", tone: "neutral", icon: RefreshCw },
  NOT_VERIFIED: { label: "Unverified", tone: "neutral" },
  OFFLINE: { label: "Offline", tone: "neutral" },
};

const toneStyles: Record<BadgeTone, string> = {
  success: "bg-[#E8EFE9] text-[#1B4332] border-[#C9D8CC]",
  emerald: "bg-[#E6F4EC] text-[#14532D] border-[#BCE0C9]",
  warning: "bg-[#FEF6E7] text-[#9A6315] border-[#F4DFB4]",
  danger: "bg-[#FEF3F2] text-[#B42318] border-[#F8D0CB]",
  info: "bg-[#EEF6FB] text-[#1D5B79] border-[#CBE1EF]",
  indigo: "bg-[#F1F2FB] text-[#353F8A] border-[#D6DAF2]",
  neutral: "bg-[#F2F4F1] text-[#59655D] border-[#E3E7E2]",
};

export interface StatusBadgeProps {
  status?: string | null;
  labelOverride?: string;
  showIcon?: boolean;
  showDot?: boolean;
  size?: "sm" | "md";
  className?: string;
}

export function StatusBadge({
  status,
  labelOverride,
  showIcon = true,
  showDot = false,
  size = "sm",
  className,
}: StatusBadgeProps) {
  const key = (status || "").toUpperCase();
  const cfg = STATUS_MAP[key] || {
    label: labelOverride || (status ? status.replace(/_/g, " ") : "Unknown"),
    tone: "neutral" as BadgeTone,
  };

  const Icon = showIcon && cfg.icon ? cfg.icon : null;
  const label = labelOverride || cfg.label;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap leading-none",
        size === "sm" ? "px-2.5 py-1 text-[11.5px]" : "px-3 py-1.5 text-[12.5px]",
        toneStyles[cfg.tone],
        className
      )}
    >
      {showDot && (
        <span
          aria-hidden="true"
          className={cn(
            "w-1.5 h-1.5 rounded-full shrink-0",
            key === "ONLINE" || key === "IN_PROGRESS" || key === "ONGOING"
              ? "bg-current"
              : "bg-current opacity-60"
          )}
        />
      )}
      {Icon && !showDot && (
        <Icon className={cn("shrink-0", size === "sm" ? "w-3 h-3" : "w-3.5 h-3.5")} strokeWidth={2} aria-hidden="true" />
      )}
      <span>{label}</span>
    </span>
  );
}

export default StatusBadge;
