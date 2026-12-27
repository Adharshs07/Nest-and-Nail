"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, Search, Video, ChevronRight } from "lucide-react";
import toast from "react-hot-toast";
import {
  getWorkerScheduledMeetingsAction,
  getWorkerMeetingsHistoryAction,
} from "@/app/actions/worker/meeting-actions";
import {
  ServiceResponseDTO,
  ServiceStatus,
  SLOT_LABELS,
  SLOT_DURATION_LABEL,
} from "@/shared/types/serviceTypes";
import Pagination from "@/app/components/ui/Pagination";
import { ListingHeader } from "@/app/components/shared/ListingHeader";
import { StatusBadge } from "@/app/components/shared/StatusBadge";
import { EmptyState } from "@/app/components/shared/EmptyState";
import { ServiceCardSkeleton } from "@/app/components/shared/Skeletons";
import {
  formatCurrency,
  getCalendarParts,
  getRelativeDayLabel,
} from "@/lib/format";

const PAGE_SIZE = 8;

type MeetingTab = "ALL" | ServiceStatus;

export default function WorkerMeetingsPage() {
  const [meetings, setMeetings] = useState<ServiceResponseDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<MeetingTab>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const fetchMeetings = async () => {
      try {
        setLoading(true);
        const [scheduledRes, historyRes] = await Promise.all([
          getWorkerScheduledMeetingsAction(),
          getWorkerMeetingsHistoryAction(),
        ]);

        const fetchedScheduled =
          scheduledRes.success && scheduledRes.data ? scheduledRes.data : [];
        const fetchedHistory =
          historyRes.success && historyRes.data ? historyRes.data : [];

        setMeetings([...fetchedScheduled, ...fetchedHistory]);
      } catch {
        toast.error("Failed to load meetings.");
      } finally {
        setLoading(false);
      }
    };
    fetchMeetings();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery]);

  const filteredMeetings = meetings
    .filter((s) => activeTab === "ALL" || s.status === activeTab)
    .filter((s) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        s.category.toLowerCase().includes(q) ||
        s.status.toLowerCase().includes(q) ||
        s.serviceId.toLowerCase().includes(q) ||
        (s.client?.name?.toLowerCase().includes(q) ?? false)
      );
    })
    .sort((a, b) => {
      const aPri = ["PENDING", "CONFIRMED", "IN_PROGRESS"].includes(a.status);
      const bPri = ["PENDING", "CONFIRMED", "IN_PROGRESS"].includes(b.status);
      if (aPri && !bPri) return -1;
      if (!aPri && bPri) return 1;
      return (
        new Date(b.scheduledDate).getTime() -
        new Date(a.scheduledDate).getTime()
      );
    });

  const totalPages = Math.ceil(filteredMeetings.length / PAGE_SIZE) || 1;
  const safePage = Math.min(currentPage, totalPages);
  const pagedMeetings = filteredMeetings.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const tabs: { id: MeetingTab; label: string; count: number }[] = [
    { id: "ALL", label: "All Meetings", count: meetings.length },
    {
      id: ServiceStatus.PENDING,
      label: "Pending",
      count: meetings.filter((m) => m.status === ServiceStatus.PENDING).length,
    },
    {
      id: ServiceStatus.CONFIRMED,
      label: "Confirmed",
      count: meetings.filter((m) => m.status === ServiceStatus.CONFIRMED).length,
    },
    {
      id: ServiceStatus.COMPLETED,
      label: "Completed",
      count: meetings.filter((m) => m.status === ServiceStatus.COMPLETED).length,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7F4] py-8 sm:py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <ListingHeader
          eyebrow="Video Consultations"
          title="Meetings schedule"
          subtitle="Review upcoming client consultations and join active calls on time."
          actions={
            <div className="relative w-full sm:w-64">
              <Search
                className="w-4 h-4 text-[#66736B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.75}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search client or ID..."
                className="w-full h-10 pl-10 pr-3.5 rounded-[10px] border border-[#E3E7E2] bg-white text-[14px] text-[#18221D] placeholder:text-[#8E9A92] focus:outline-none focus:border-[#2D6A4F] focus:ring-[3px] focus:ring-[#2D6A4F]/12"
              />
            </div>
          }
        />

        {/* Tabs */}
        <div className="flex items-center gap-1 bg-white border border-[#E3E7E2] rounded-xl p-1.5 overflow-x-auto max-w-xl">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 h-9 px-3.5 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? "bg-[#0F291E] text-white"
                    : "text-[#66736B] hover:text-[#0F291E] hover:bg-[#E8EFE9]/60"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[11px] tabular-nums ${
                    isActive
                      ? "bg-white/15 text-white"
                      : "bg-[#F2F4F1] text-[#66736B]"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Content */}
        {loading ? (
          <div className="space-y-3.5">
            <ServiceCardSkeleton />
            <ServiceCardSkeleton />
          </div>
        ) : pagedMeetings.length > 0 ? (
          <>
            <div className="flex flex-col gap-3.5">
              {pagedMeetings.map((meeting) => {
                const slotType = meeting.selectedSlots?.[0]?.slotType;
                const slotLabel =
                  slotType && SLOT_LABELS[slotType]
                    ? SLOT_LABELS[slotType]
                    : "Time TBD";
                const durationLabel =
                  slotType && SLOT_DURATION_LABEL[slotType]
                    ? SLOT_DURATION_LABEL[slotType]
                    : "15 mins";
                const cal = getCalendarParts(meeting.scheduledDate);
                const relativeDay = getRelativeDayLabel(meeting.scheduledDate);
                const isOngoing = meeting.status === ServiceStatus.IN_PROGRESS;
                const canJoin = [
                  ServiceStatus.CONFIRMED,
                  ServiceStatus.IN_PROGRESS,
                ].includes(meeting.status);

                return (
                  <Link
                    key={meeting.serviceId}
                    href={`/worker/meetings/${meeting.serviceId}`}
                    className={`group flex flex-col sm:flex-row sm:items-center gap-4 bg-white border rounded-2xl p-5 transition-all duration-200 hover:shadow-[0_12px_28px_-18px_rgba(15,41,30,0.16)] ${
                      isOngoing
                        ? "border-[#2D6A4F] ring-1 ring-[#2D6A4F]/15"
                        : "border-[#E3E7E2] hover:border-[#C5CEC7]"
                    }`}
                  >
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

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={meeting.status} />
                        <span className="text-[12px] font-medium text-[#2D6A4F]">
                          {isOngoing ? "Meeting in progress" : relativeDay}
                        </span>
                        <span className="text-[11.5px] font-mono text-[#66736B]">
                          #{meeting.serviceId.slice(-6).toUpperCase()}
                        </span>
                      </div>

                      <h3 className="font-heading text-[16px] font-semibold text-[#0F291E] truncate">
                        {meeting.client?.name
                          ? `Consultation with ${meeting.client.name}`
                          : "Client video consultation"}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#66736B]">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" strokeWidth={1.75} />
                          {slotLabel} ({durationLabel})
                        </span>
                        {typeof meeting.totalAmount === "number" &&
                          meeting.totalAmount > 0 && (
                            <span className="tabular-nums font-medium text-[#18221D]">
                              {formatCurrency(meeting.totalAmount)}
                            </span>
                          )}
                      </div>
                    </div>

                    <div className="flex items-center justify-end shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E3E7E2]">
                      {canJoin ? (
                        <span className="inline-flex items-center gap-1.5 h-9 px-4 rounded-[10px] bg-[#0F291E] group-hover:bg-[#1B4332] text-white text-[13px] font-medium transition-colors">
                          <Video className="w-3.5 h-3.5" strokeWidth={1.75} />
                          {isOngoing ? "Join now" : "Open room"}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[#2D6A4F]">
                          Details
                          <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>

            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              onPageChange={(p) => {
                setCurrentPage(p);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          </>
        ) : (
          <EmptyState
            icon={<Video className="w-5 h-5" strokeWidth={1.75} />}
            title="No meetings scheduled"
            description="Client video consultations matching your filter will appear here."
          />
        )}
      </div>
    </div>
  );
}
