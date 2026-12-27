"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Clock,
  ChevronRight,
  Video,
  Calendar,
  CheckCircle2,
} from "lucide-react";
import {
  ServiceResponseDTO,
  ServiceStatus,
  SLOT_LABELS,
  SLOT_DURATION_LABEL,
} from "@/shared/types/serviceTypes";
import { User } from "@/shared/types/userTypes";
import Pagination from "@/app/components/ui/Pagination";
import { WorkerAvatar } from "@/app/components/shared/WorkerAvatar";
import { StatusBadge } from "@/app/components/shared/StatusBadge";
import { EmptyState } from "@/app/components/shared/EmptyState";
import {
  formatCurrency,
  getCalendarParts,
  getRelativeDayLabel,
} from "@/lib/format";

const PAGE_SIZE = 6;

interface Props {
  scheduled: ServiceResponseDTO[];
  history: ServiceResponseDTO[];
  workerMap: Record<string, Partial<User>>;
}

type TabId = "upcoming" | "history";

export default function ClientMeetingsView({
  scheduled,
  history,
  workerMap,
}: Props) {
  const [activeTab, setActiveTab] = useState<TabId>("upcoming");
  const [activePage, setActivePage] = useState(1);
  const [historyPage, setHistoryPage] = useState(1);

  const list = activeTab === "upcoming" ? scheduled : history;
  const page = activeTab === "upcoming" ? activePage : historyPage;
  const setPage = activeTab === "upcoming" ? setActivePage : setHistoryPage;
  const totalPages = Math.ceil(list.length / PAGE_SIZE);
  const paged = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const renderMeetingCard = (meeting: ServiceResponseDTO) => {
    const worker = workerMap[meeting.workerId];
    const slotType = meeting.selectedSlots?.[0]?.slotType;
    const slotLabel =
      slotType && SLOT_LABELS[slotType] ? SLOT_LABELS[slotType] : "Time TBD";
    const durationLabel =
      slotType && SLOT_DURATION_LABEL[slotType]
        ? SLOT_DURATION_LABEL[slotType]
        : "15 mins";
    const cal = getCalendarParts(meeting.scheduledDate);
    const relativeDay = getRelativeDayLabel(meeting.scheduledDate);
    const isOngoing = meeting.status === ServiceStatus.IN_PROGRESS;
    const canViewJoin = [
      ServiceStatus.CONFIRMED,
      ServiceStatus.IN_PROGRESS,
    ].includes(meeting.status);

    return (
      <Link
        key={meeting.serviceId}
        href={`/client/meetings/${meeting.serviceId}`}
        className={`group flex flex-col sm:flex-row sm:items-center gap-4 bg-white border rounded-2xl p-5 transition-all duration-200 hover:shadow-[0_12px_28px_-18px_rgba(15,41,30,0.16)] ${
          isOngoing
            ? "border-[#2D6A4F] ring-1 ring-[#2D6A4F]/15"
            : "border-[#E3E7E2] hover:border-[#C5CEC7]"
        }`}
      >
        {/* Calendar Date Block */}
        <div
          className={`flex sm:flex-col items-center justify-center gap-2 sm:gap-0 px-4 py-2.5 sm:w-[76px] sm:py-3 rounded-xl border shrink-0 text-center ${
            isOngoing
              ? "bg-[#0F291E] border-[#0F291E] text-white"
              : "bg-[#F8F7F4] border-[#E3E7E2] text-[#0F291E]"
          }`}
        >
          <span
            className={`text-[11px] font-medium uppercase tracking-wider ${
              isOngoing ? "text-[#B89B72]" : "text-[#66736B]"
            }`}
          >
            {cal.month}
          </span>
          <span className="font-heading text-[22px] font-semibold leading-tight tabular-nums">
            {cal.day}
          </span>
          <span
            className={`text-[11px] ${
              isOngoing ? "text-white/70" : "text-[#66736B]"
            }`}
          >
            {cal.weekday}
          </span>
        </div>

        {/* Participant & Timing Info */}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={meeting.status} />
            <span className="text-[12px] font-medium text-[#2D6A4F]">
              {isOngoing ? "Meeting in progress" : relativeDay}
            </span>
          </div>

          <div className="flex items-center gap-3 min-w-0">
            <WorkerAvatar
              profileImageUrl={worker?.profileImageUrl || meeting.worker?.profileImageUrl}
              profilePictureUrl={worker?.profilePictureUrl || meeting.worker?.profilePictureUrl}
              name={worker?.name || meeting.worker?.name || "Professional"}
              size="sm"
              shape="circle"
            />
            <div className="min-w-0">
              <h3 className="font-heading text-[16px] font-semibold text-[#0F291E] truncate">
                {worker?.name || meeting.worker?.name || "Professional"}
              </h3>
              <p className="text-[13px] text-[#66736B] flex flex-wrap items-center gap-x-3 gap-y-0.5">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" strokeWidth={1.75} />
                  {slotLabel} ({durationLabel})
                </span>
                {typeof meeting.totalAmount === "number" && meeting.totalAmount > 0 && (
                  <span className="tabular-nums font-medium text-[#18221D]">
                    {formatCurrency(meeting.totalAmount)}
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Right Action */}
        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E3E7E2]">
          {canViewJoin ? (
            <span className="inline-flex items-center gap-1.5 h-9 px-4 rounded-[10px] bg-[#0F291E] group-hover:bg-[#1B4332] text-white text-[13px] font-medium transition-colors">
              <Video className="w-3.5 h-3.5" strokeWidth={1.75} />
              {isOngoing ? "Join now" : "Open room"}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[#2D6A4F] group-hover:text-[#0F291E] transition-colors">
              View details
              <ChevronRight
                className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                strokeWidth={1.75}
              />
            </span>
          )}
        </div>
      </Link>
    );
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Meeting filter"
        className="flex items-center gap-1 bg-white border border-[#E3E7E2] rounded-xl p-1.5 max-w-md"
      >
        {([
          { id: "upcoming" as TabId, label: "Upcoming", count: scheduled.length, icon: Calendar },
          { id: "history" as TabId, label: "Past meetings", count: history.length, icon: CheckCircle2 },
        ]).map(({ id, label, count, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(id)}
              className={`flex-1 flex items-center justify-center gap-2 h-10 px-4 rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer ${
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

      {paged.length > 0 ? (
        <>
          <div className="flex flex-col gap-3.5">{paged.map(renderMeetingCard)}</div>
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={(p) => {
              setPage(p);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </>
      ) : (
        <EmptyState
          icon={<Video className="w-5 h-5" strokeWidth={1.75} />}
          title={
            activeTab === "upcoming"
              ? "No upcoming meetings"
              : "No past meetings yet"
          }
          description={
            activeTab === "upcoming"
              ? "Your scheduled video consultations will appear here."
              : "Completed or cancelled consultations will be listed here."
          }
          action={
            activeTab === "upcoming" ? (
              <Link
                href="/client/workers"
                className="inline-flex items-center justify-center h-10 px-5 rounded-[10px] bg-[#0F291E] text-white text-[13.5px] font-medium hover:bg-[#1B4332] transition-colors"
              >
                Find a professional
              </Link>
            ) : undefined
          }
        />
      )}
    </div>
  );
}
