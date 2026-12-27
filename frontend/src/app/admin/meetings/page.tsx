"use client";

import React, { useState, useEffect } from "react";
import {
  Eye,
  Calendar,
  Briefcase,
  User,
  Activity,
  CheckSquare,
  Video,
} from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import DataTable, {
  Column,
} from "@/app/components/containers/widgets/DataTable";
import { AdminServiceResponseDTO } from "@/shared/types/serviceTypes";
import { getAdminServicesAction } from "@/app/actions/admin/service-actions";
import { formatMeetingDate } from "@/utils/dateTime";
import { ListingHeader } from "@/app/components/shared/ListingHeader";
import { StatusBadge } from "@/app/components/shared/StatusBadge";
import { formatLabel } from "@/lib/format";

const AdminMeetingsPage = () => {
  const router = useRouter();
  const [meetings, setMeetings] = useState<AdminServiceResponseDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchMeetings = async () => {
      try {
        setLoading(true);
        const res = await getAdminServicesAction();
        if (!res.success) {
          throw new Error(res.error || "Failed to load meetings");
        }
        const meetingsOnly = (res.data || []).filter(
          (s) => s.category === "VIDEO_CALL"
        );
        setMeetings(meetingsOnly);
      } catch (error: unknown) {
        toast.error(
          error instanceof Error ? error.message : "Failed to load meetings"
        );
      } finally {
        setLoading(false);
      }
    };
    fetchMeetings();
  }, []);

  const filteredMeetings = meetings.filter((m) => {
    const q = searchQuery.toLowerCase();
    return (
      m.category.toLowerCase().includes(q) ||
      m.client.name.toLowerCase().includes(q) ||
      m.worker.name.toLowerCase().includes(q) ||
      m.status.toLowerCase().includes(q) ||
      m.serviceId.toLowerCase().includes(q)
    );
  });

  const totalMeetings = meetings.length;
  const activeMeetings = meetings.filter((m) =>
    ["OPEN", "PENDING", "CONFIRMED", "IN_PROGRESS"].includes(m.status)
  ).length;
  const completedMeetings = meetings.filter(
    (m) => m.status === "COMPLETED"
  ).length;

  const columns: Column<AdminServiceResponseDTO>[] = [
    {
      header: "Consultation",
      accessorKey: "category",
      className: "min-w-[200px]",
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#E8EFE9] text-[#0F291E] flex items-center justify-center shrink-0">
            <Video size={16} strokeWidth={1.75} />
          </div>
          <div className="min-w-0">
            <div className="font-medium text-[#0F291E]">Video consultation</div>
            <div className="text-[12px] text-[#66736B] font-mono">
              #{row.serviceId.slice(-6).toUpperCase()}
            </div>
          </div>
        </div>
      ),
    },
    {
      header: "Participants",
      accessorKey: "client",
      cell: (row) => (
        <div className="flex flex-col gap-1 text-[13px]">
          <div className="flex items-center gap-2 text-[#18221D] font-medium">
            <User size={13} className="text-[#66736B]" strokeWidth={1.75} />
            <span>{row.client.name}</span>
          </div>
          <div className="flex items-center gap-2 text-[#66736B]">
            <Briefcase size={13} className="text-[#2D6A4F]" strokeWidth={1.75} />
            <span>{row.worker.name}</span>
          </div>
        </div>
      ),
    },
    {
      header: "Schedule",
      accessorKey: "scheduledDate",
      cell: (row) => (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-[13.5px] text-[#18221D] font-medium">
            <Calendar size={13} className="text-[#2D6A4F]" strokeWidth={1.75} />
            {formatMeetingDate(row.scheduledDate)}
          </div>
          <div className="flex gap-1 flex-wrap">
            {row.selectedSlots?.slice(0, 2).map((slot, idx) => (
              <span
                key={idx}
                className="text-[11px] bg-[#F8F7F4] text-[#66736B] px-2 py-0.5 rounded-md border border-[#E3E7E2]"
              >
                {formatLabel(slot.slotType)}
              </span>
            ))}
          </div>
        </div>
      ),
    },
    {
      header: "Status",
      accessorKey: "status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: "Duration",
      accessorKey: "duration",
      cell: (row) => (
        <span className="text-[13.5px] font-medium text-[#18221D] tabular-nums">
          {row.videoCall?.duration || "—"}
        </span>
      ),
    },
    {
      header: "Payment",
      accessorKey: "paymentStatus",
      cell: (row) => (
        <StatusBadge status={row.paymentStatus} showIcon={false} />
      ),
    },
    {
      header: "",
      className: "text-right",
      cell: (row) => (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/admin/meetings/${row.serviceId}`);
            }}
            className="inline-flex items-center gap-1.5 h-8 px-3 bg-white border border-[#E3E7E2] hover:bg-[#E8EFE9]/70 hover:border-[#C5CEC7] rounded-lg text-[#18221D] text-[12.5px] font-medium transition-colors cursor-pointer"
          >
            <Eye size={14} strokeWidth={1.75} />
            View
          </button>
        </div>
      ),
    },
  ];

  const stats = [
    { title: "Total meetings", value: totalMeetings, icon: Calendar },
    { title: "Active & scheduled", value: activeMeetings, icon: Activity },
    { title: "Completed", value: completedMeetings, icon: CheckSquare },
  ];

  return (
    <div className="max-w-[1600px] mx-auto space-y-6 pb-8">
      <ListingHeader
        eyebrow="Administration"
        title="Meetings management"
        subtitle="Oversee scheduled consultations, live sessions, and call durations."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map(({ title, value, icon: Icon }) => (
          <div
            key={title}
            className="p-5 rounded-2xl border border-[#E3E7E2] bg-white flex items-center justify-between"
          >
            <div>
              <p className="text-[13px] font-medium text-[#66736B] mb-1">
                {title}
              </p>
              <h3 className="font-heading text-3xl font-semibold text-[#0F291E] tabular-nums">
                {value}
              </h3>
            </div>
            <div className="w-11 h-11 rounded-xl bg-[#E8EFE9] text-[#0F291E] flex items-center justify-center">
              <Icon size={20} strokeWidth={1.75} />
            </div>
          </div>
        ))}
      </div>

      <div className="min-h-[560px]">
        <DataTable<AdminServiceResponseDTO>
          title="All consultations"
          columns={columns}
          data={filteredMeetings}
          isLoading={loading}
          searchPlaceholder="Search client, worker, status, or ID..."
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          onRowClick={(row) => router.push(`/admin/meetings/${row.serviceId}`)}
        />
      </div>
    </div>
  );
};

export default AdminMeetingsPage;
