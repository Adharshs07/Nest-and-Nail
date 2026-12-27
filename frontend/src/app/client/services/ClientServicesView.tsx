"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Clock,
  ChevronRight,
  X,
  Briefcase,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  Ban,
  MapPin,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  ServiceResponseDTO,
  SLOT_LABELS,
} from "@/shared/types/serviceTypes";
import { User } from "@/shared/types/userTypes";
import { cancelServiceAction } from "@/app/actions/client/service-actions";
import Pagination from "@/app/components/ui/Pagination";
import { WorkerAvatar } from "@/app/components/shared/WorkerAvatar";
import { StatusBadge } from "@/app/components/shared/StatusBadge";
import { EmptyState } from "@/app/components/shared/EmptyState";
import {
  formatCurrency,
  formatLabel,
  formatShortDate,
} from "@/lib/format";

const PAGE_SIZE = 6;

interface Props {
  ongoing: ServiceResponseDTO[];
  history: ServiceResponseDTO[];
  cancelled: ServiceResponseDTO[];
  workerMap: Record<string, Partial<User>>;
}

type TabId = "active" | "history" | "cancelled";
type CancelStep = "reason" | "confirm";

interface CancelModalState {
  service: ServiceResponseDTO;
  step: CancelStep;
  reason: string;
  isSubmitting: boolean;
}

export default function ClientServicesView({
  ongoing,
  history,
  cancelled,
  workerMap,
}: Props) {
  const [activeTab, setActiveTab] = useState<TabId>("active");
  const [activePage, setActivePage] = useState(1);
  const [historyPage, setHistoryPage] = useState(1);
  const [cancelledPage, setCancelledPage] = useState(1);
  const [cancelModal, setCancelModal] = useState<CancelModalState | null>(null);
  const [localOngoing, setLocalOngoing] =
    useState<ServiceResponseDTO[]>(ongoing);
  const router = useRouter();

  const listMap: Record<TabId, ServiceResponseDTO[]> = {
    active: localOngoing,
    history,
    cancelled,
  };
  const pageMap: Record<TabId, [number, (p: number) => void]> = {
    active: [activePage, setActivePage],
    history: [historyPage, setHistoryPage],
    cancelled: [cancelledPage, setCancelledPage],
  };

  const currentList = listMap[activeTab];
  const [currentPage, setCurrentPage] = pageMap[activeTab];
  const totalPages = Math.ceil(currentList.length / PAGE_SIZE);
  const pagedItems = currentList.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const closeCancelModal = () => {
    if (cancelModal?.isSubmitting) return;
    setCancelModal(null);
  };

  const handleCancelSubmit = async () => {
    if (!cancelModal) return;
    const { service, reason } = cancelModal;

    if (!reason.trim()) {
      toast.error("Please provide a reason for cancellation.");
      return;
    }

    if (cancelModal.step === "reason") {
      setCancelModal((prev) => (prev ? { ...prev, step: "confirm" } : prev));
      return;
    }

    setCancelModal((prev) => (prev ? { ...prev, isSubmitting: true } : prev));
    const res = await cancelServiceAction(service.serviceId, reason.trim());

    if (res.success) {
      toast.success("Service cancelled successfully.");
      setLocalOngoing((prev) =>
        prev.filter((s) => s.serviceId !== service.serviceId)
      );
      setCancelModal(null);
    } else {
      toast.error(res.error || "Failed to cancel service.");
      setCancelModal((prev) => (prev ? { ...prev, isSubmitting: false } : prev));
    }
  };

  const tabs: {
    id: TabId;
    label: string;
    count: number;
    icon: React.ElementType;
  }[] = [
    { id: "active", label: "Active & Upcoming", count: localOngoing.length, icon: Briefcase },
    { id: "history", label: "Completed", count: history.length, icon: CheckCircle2 },
    { id: "cancelled", label: "Cancelled", count: cancelled.length, icon: Ban },
  ];

  const renderServiceCard = (service: ServiceResponseDTO) => {
    const worker = workerMap[service.workerId];
    const slotType = service.selectedSlots?.[0]?.slotType;
    const slotLabel = slotType ? SLOT_LABELS[slotType] || formatLabel(slotType) : null;
    const locality = [service.address?.city, service.address?.state]
      .filter(Boolean)
      .join(", ");

    return (
      <article
        key={service.serviceId}
        onClick={() => router.push(`/client/services/${service.serviceId}`)}
        className="group bg-white border border-[#E3E7E2] rounded-2xl p-5 hover:border-[#C5CEC7] hover:shadow-[0_12px_28px_-18px_rgba(15,41,30,0.16)] transition-all duration-200 cursor-pointer flex flex-col gap-4"
      >
        {/* Top Row: Avatar + Title + Status */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <WorkerAvatar
              profileImageUrl={worker?.profileImageUrl || service.worker?.profileImageUrl}
              profilePictureUrl={worker?.profilePictureUrl || service.worker?.profilePictureUrl}
              name={worker?.name || service.worker?.name || "Professional"}
              size="md"
              shape="rounded"
            />
            <div className="min-w-0">
              <h3 className="font-heading text-[16px] font-semibold text-[#0F291E] truncate">
                {service.title || formatLabel(service.category)}
              </h3>
              <p className="text-[13px] text-[#66736B] truncate">
                {worker?.name || service.worker?.name || "Assigned professional"} ·{" "}
                {formatLabel(service.category)}
              </p>
            </div>
          </div>
          <StatusBadge status={service.status} />
        </div>

        {/* Details Grid */}
        <div className="bg-[#F8F7F4] border border-[#E3E7E2]/80 rounded-xl p-3.5 space-y-2 text-[13px]">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[#18221D] font-medium">
              <Calendar className="w-3.5 h-3.5 text-[#2D6A4F]" strokeWidth={1.75} />
              {formatShortDate(service.scheduledDate)}
            </span>
            <span className="text-[11.5px] font-mono text-[#66736B]">
              #{service.serviceId.slice(-6).toUpperCase()}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#66736B]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" strokeWidth={1.75} />
              {slotLabel || `${service.selectedSlots.length} slot(s)`}
            </span>
            {locality && (
              <span className="inline-flex items-center gap-1.5 truncate">
                <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                <span className="truncate">{locality}</span>
              </span>
            )}
          </div>
        </div>

        {/* Bottom Row: Price + Payment + Action */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2.5">
            {typeof service.totalAmount === "number" && service.totalAmount > 0 && (
              <span className="font-heading text-[16px] font-semibold text-[#0F291E] tabular-nums">
                {formatCurrency(service.totalAmount)}
              </span>
            )}
            <StatusBadge
              status={service.paymentStatus}
              showIcon={false}
              size="sm"
            />
          </div>

          <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[#2D6A4F] group-hover:text-[#0F291E] transition-colors">
            Details
            <ChevronRight
              className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
              strokeWidth={1.75}
            />
          </span>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-6">
      {/* Clean Tab Bar */}
      <div
        role="tablist"
        aria-label="Service status filter"
        className="flex items-center gap-1 bg-white border border-[#E3E7E2] rounded-xl p-1.5 overflow-x-auto"
      >
        {tabs.map(({ id, label, count, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(id)}
              className={`flex-1 min-w-max flex items-center justify-center gap-2 h-10 px-4 rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? "bg-[#0F291E] text-white"
                  : "text-[#66736B] hover:text-[#0F291E] hover:bg-[#E8EFE9]/60"
              }`}
            >
              <Icon className="w-4 h-4" strokeWidth={1.75} />
              <span>{label}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11.5px] tabular-nums ${
                  isActive
                    ? "bg-white/15 text-white"
                    : "bg-[#F2F4F1] text-[#66736B]"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Results */}
      {pagedItems.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pagedItems.map(renderServiceCard)}
          </div>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(p) => {
              setCurrentPage(p);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </>
      ) : (
        <EmptyState
          icon={
            activeTab === "active" ? (
              <Briefcase className="w-5 h-5" strokeWidth={1.75} />
            ) : activeTab === "history" ? (
              <CheckCircle2 className="w-5 h-5" strokeWidth={1.75} />
            ) : (
              <Ban className="w-5 h-5" strokeWidth={1.75} />
            )
          }
          title={
            activeTab === "active"
              ? "No active services yet"
              : activeTab === "history"
                ? "No completed services"
                : "No cancelled services"
          }
          description={
            activeTab === "active"
              ? "Find a skilled professional to book your next home maintenance or repair visit."
              : activeTab === "history"
                ? "Your completed service bookings will appear here."
                : "You haven't cancelled any bookings."
          }
          action={
            activeTab === "active" ? (
              <Link
                href="/client/workers"
                className="inline-flex items-center justify-center h-10 px-5 rounded-[10px] bg-[#0F291E] text-white text-[13.5px] font-medium hover:bg-[#1B4332] transition-colors"
              >
                Find professionals
              </Link>
            ) : undefined
          }
        />
      )}

      {/* Cancel Confirmation Modal */}
      {cancelModal && (
        <div
          className="fixed inset-0 bg-[#0F291E]/45 backdrop-blur-[3px] z-[60] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={closeCancelModal}
        >
          <div
            className="bg-[#F8F7F4] border border-[#E3E7E2] rounded-2xl max-w-md w-full shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E3E7E2] bg-white">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="w-5 h-5 text-[#B42318]" strokeWidth={1.75} />
                <h3 className="font-heading font-semibold text-[#0F291E] text-[17px]">
                  {cancelModal.step === "reason"
                    ? "Cancel booking"
                    : "Confirm cancellation"}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeCancelModal}
                disabled={cancelModal.isSubmitting}
                className="p-1.5 rounded-lg text-[#66736B] hover:bg-[#E8EFE9]/70 transition-colors"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-white border border-[#E3E7E2] rounded-xl p-4">
                <p className="text-[12px] text-[#66736B]">Service</p>
                <p className="font-heading font-semibold text-[#0F291E]">
                  {formatLabel(cancelModal.service.category)}
                </p>
                <p className="text-[13px] text-[#66736B] mt-0.5">
                  {formatShortDate(cancelModal.service.scheduledDate)}
                </p>
              </div>

              {cancelModal.step === "reason" ? (
                <>
                  <div>
                    <label
                      htmlFor="cancel-reason-input"
                      className="block text-[13.5px] font-medium text-[#18221D] mb-1.5"
                    >
                      Reason for cancellation <span className="text-[#B42318]">*</span>
                    </label>
                    <textarea
                      id="cancel-reason-input"
                      rows={3}
                      value={cancelModal.reason}
                      onChange={(e) =>
                        setCancelModal((prev) =>
                          prev ? { ...prev, reason: e.target.value } : prev
                        )
                      }
                      placeholder="Please share why you need to cancel..."
                      className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#E3E7E2] bg-white text-[14px] text-[#18221D] placeholder:text-[#8E9A92] focus:outline-none focus:border-[#2D6A4F] focus:ring-[3px] focus:ring-[#2D6A4F]/12 resize-none"
                    />
                  </div>
                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={closeCancelModal}
                      className="flex-1 h-10 rounded-[10px] border border-[#E3E7E2] bg-white text-[#18221D] text-[14px] font-medium hover:bg-[#F8F7F4]"
                    >
                      Keep booking
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelSubmit}
                      disabled={!cancelModal.reason.trim()}
                      className="flex-1 h-10 rounded-[10px] bg-[#B42318] hover:bg-[#912018] disabled:opacity-45 text-white text-[14px] font-medium"
                    >
                      Continue
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="bg-[#FEF3F2] border border-[#F8D0CB] rounded-xl p-4">
                    <p className="text-[13.5px] font-semibold text-[#B42318]">
                      This action cannot be undone.
                    </p>
                    <p className="text-[12.5px] text-[#B42318]/85 mt-0.5">
                      The reserved slot will be released immediately.
                    </p>
                  </div>
                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setCancelModal((prev) =>
                          prev ? { ...prev, step: "reason" } : prev
                        )
                      }
                      disabled={cancelModal.isSubmitting}
                      className="flex-1 h-10 rounded-[10px] border border-[#E3E7E2] bg-white text-[#18221D] text-[14px] font-medium"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelSubmit}
                      disabled={cancelModal.isSubmitting}
                      className="flex-1 h-10 rounded-[10px] bg-[#B42318] hover:bg-[#912018] text-white text-[14px] font-medium inline-flex items-center justify-center gap-2"
                    >
                      {cancelModal.isSubmitting && (
                        <RotateCcw className="w-4 h-4 animate-spin" />
                      )}
                      <span>
                        {cancelModal.isSubmitting ? "Cancelling..." : "Confirm cancel"}
                      </span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
