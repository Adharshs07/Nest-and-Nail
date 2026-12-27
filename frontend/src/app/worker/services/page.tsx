"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  Search,
  ChevronRight,
  Briefcase,
} from "lucide-react";
import toast from "react-hot-toast";
import { getWorkerServicesAction } from "@/app/actions/worker/service-actions";
import {
  ServiceResponseDTO,
  SlotType,
  ServiceStatus,
} from "@/shared/types/serviceTypes";
import Pagination from "@/app/components/ui/Pagination";
import { ListingHeader } from "@/app/components/shared/ListingHeader";
import { StatusBadge } from "@/app/components/shared/StatusBadge";
import { EmptyState } from "@/app/components/shared/EmptyState";
import { ServiceCardSkeleton } from "@/app/components/shared/Skeletons";
import {
  formatCurrency,
  formatLabel,
  formatShortDate,
} from "@/lib/format";

const PAGE_SIZE = 8;

type ServiceTab = "ALL" | ServiceStatus | "CANCELLED_GROUP";

export default function WorkerServicesPage() {
  const [services, setServices] = useState<ServiceResponseDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ServiceTab>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        const response = await getWorkerServicesAction();
        if (response.success && response.data) {
          setServices(response.data);
        } else if (!response.success && response.error) {
          toast.error(response.error);
        }
      } catch {
        toast.error("Failed to load services.");
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery]);

  const formatSlotType = (slotType: string) => {
    switch (slotType) {
      case SlotType.MORNING_HALF:
        return "Morning Half";
      case SlotType.EVENING_HALF:
        return "Evening Half";
      case SlotType.FULL_DAY:
        return "Full Day";
      default:
        return formatLabel(slotType);
    }
  };

  const matchesTab = (s: ServiceResponseDTO, tab: ServiceTab) => {
    if (tab === "ALL") return true;
    if (tab === "CANCELLED_GROUP") {
      return [
        ServiceStatus.CANCELLED,
        ServiceStatus.CANCELLED_BY_CLIENT,
        ServiceStatus.CANCELLED_BY_WORKER,
      ].includes(s.status);
    }
    return s.status === tab;
  };

  const filteredServices = services
    .filter((s) => matchesTab(s, activeTab))
    .filter((s) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        s.category.toLowerCase().includes(q) ||
        s.status.toLowerCase().includes(q) ||
        s.serviceId.toLowerCase().includes(q) ||
        (s.title?.toLowerCase().includes(q) ?? false) ||
        (s.client?.name?.toLowerCase().includes(q) ?? false)
      );
    });

  const totalPages = Math.ceil(filteredServices.length / PAGE_SIZE);
  const safePage = Math.min(currentPage, Math.max(1, totalPages));
  const pagedServices = filteredServices.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const tabs: { id: ServiceTab; label: string; count: number }[] = [
    { id: "ALL", label: "All", count: services.length },
    {
      id: ServiceStatus.PENDING,
      label: "Pending",
      count: services.filter((s) => s.status === ServiceStatus.PENDING).length,
    },
    {
      id: ServiceStatus.CONFIRMED,
      label: "Confirmed",
      count: services.filter((s) => s.status === ServiceStatus.CONFIRMED).length,
    },
    {
      id: ServiceStatus.IN_PROGRESS,
      label: "In Progress",
      count: services.filter((s) => s.status === ServiceStatus.IN_PROGRESS)
        .length,
    },
    {
      id: ServiceStatus.COMPLETED,
      label: "Completed",
      count: services.filter((s) => s.status === ServiceStatus.COMPLETED).length,
    },
    {
      id: "CANCELLED_GROUP",
      label: "Cancelled",
      count: services.filter((s) => matchesTab(s, "CANCELLED_GROUP")).length,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7F4] py-8 sm:py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <ListingHeader
          eyebrow="Worker Portal"
          title="Assigned services"
          subtitle="Manage incoming jobs, track active visits, and review your service history."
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
                placeholder="Search category or ID..."
                className="w-full h-10 pl-10 pr-3.5 rounded-[10px] border border-[#E3E7E2] bg-white text-[14px] text-[#18221D] placeholder:text-[#8E9A92] focus:outline-none focus:border-[#2D6A4F] focus:ring-[3px] focus:ring-[#2D6A4F]/12"
              />
            </div>
          }
        />

        {/* Status Tabs */}
        <div className="flex items-center gap-1 bg-white border border-[#E3E7E2] rounded-xl p-1.5 overflow-x-auto">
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ServiceCardSkeleton />
            <ServiceCardSkeleton />
            <ServiceCardSkeleton />
            <ServiceCardSkeleton />
          </div>
        ) : pagedServices.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pagedServices.map((service) => {
                const slotType = service.selectedSlots?.[0]?.slotType;
                return (
                  <Link
                    key={service.serviceId}
                    href={`/worker/services/${service.serviceId}`}
                    className="group bg-white border border-[#E3E7E2] rounded-2xl p-5 hover:border-[#C5CEC7] hover:shadow-[0_12px_28px_-18px_rgba(15,41,30,0.16)] transition-all duration-200 flex flex-col gap-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="text-[11.5px] font-mono text-[#66736B]">
                          #{service.serviceId.slice(-6).toUpperCase()}
                        </span>
                        <h3 className="font-heading text-[17px] font-semibold text-[#0F291E] truncate mt-0.5">
                          {service.title || formatLabel(service.category)}
                        </h3>
                        <p className="text-[13px] text-[#66736B]">
                          {formatLabel(service.category)}
                          {service.client?.name ? ` · ${service.client.name}` : ""}
                        </p>
                      </div>
                      <StatusBadge status={service.status} />
                    </div>

                    <div className="bg-[#F8F7F4] border border-[#E3E7E2]/80 rounded-xl p-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[#18221D]">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Calendar
                          className="w-3.5 h-3.5 text-[#2D6A4F]"
                          strokeWidth={1.75}
                        />
                        {formatShortDate(service.scheduledDate)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#66736B]">
                        <Clock className="w-3.5 h-3.5" strokeWidth={1.75} />
                        {slotType
                          ? formatSlotType(slotType)
                          : `${service.selectedSlots?.length || 1} slot(s)`}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-2.5">
                        {typeof service.totalAmount === "number" &&
                          service.totalAmount > 0 && (
                            <span className="font-heading text-[16px] font-semibold text-[#0F291E] tabular-nums">
                              {formatCurrency(service.totalAmount)}
                            </span>
                          )}
                        <StatusBadge
                          status={service.paymentStatus}
                          showIcon={false}
                        />
                      </div>

                      <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[#2D6A4F] group-hover:text-[#0F291E]">
                        Open job
                        <ChevronRight
                          className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                          strokeWidth={1.75}
                        />
                      </span>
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
            icon={<Briefcase className="w-5 h-5" strokeWidth={1.75} />}
            title="No services found"
            description="No bookings match the selected status or search query."
            action={
              (activeTab !== "ALL" || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("ALL");
                    setSearchQuery("");
                  }}
                  className="h-10 px-5 rounded-[10px] bg-[#0F291E] text-white text-[13.5px] font-medium cursor-pointer"
                >
                  Clear filters
                </button>
              )
            }
          />
        )}
      </div>
    </div>
  );
}
