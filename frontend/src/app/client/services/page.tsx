import React from "react";
import { getClientServiceHistoryAction } from "@/app/actions/client/service-actions";
import { getWorkerDetailAction } from "@/app/actions/client/view-worker-actions";
import ClientServicesView from "./ClientServicesView";
import { ListingHeader } from "@/app/components/shared/ListingHeader";
import Link from "next/link";
import { Search } from "lucide-react";
import { User } from "@/shared/types/userTypes";

export const metadata = {
  title: "My Services",
};

export default async function ClientServicesPage() {
  const res = await getClientServiceHistoryAction();
  const allServicesRaw = res.success && res.data ? res.data : [];

  const sortedServices = [...allServicesRaw].sort(
    (a, b) =>
      new Date(b.scheduledDate).getTime() - new Date(a.scheduledDate).getTime()
  );

  const ongoingServices = sortedServices.filter((s) =>
    ["OPEN", "PENDING", "CONFIRMED", "IN_PROGRESS"].includes(s.status)
  );

  const cancelledServices = sortedServices.filter((s) =>
    ["CANCELLED", "CANCELLED_BY_CLIENT", "CANCELLED_BY_WORKER"].includes(s.status)
  );

  const historyServices = sortedServices.filter(
    (s) =>
      ![
        "OPEN",
        "PENDING",
        "CONFIRMED",
        "IN_PROGRESS",
        "CANCELLED",
        "CANCELLED_BY_CLIENT",
        "CANCELLED_BY_WORKER",
      ].includes(s.status)
  );

  const uniqueWorkerIds = Array.from(
    new Set(sortedServices.map((s) => s.workerId))
  );

  const workerResponses = await Promise.all(
    uniqueWorkerIds.map((id) => getWorkerDetailAction(id))
  );

  const workerMap: Record<string, Partial<User>> = {};
  workerResponses.forEach((r) => {
    if (r.success && r.data) {
      workerMap[r.data.id || r.data.userId || ""] = r.data;
    }
  });

  return (
    <div className="min-h-screen bg-[#F8F7F4] py-8 sm:py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        <ListingHeader
          eyebrow="Bookings"
          title="My services"
          subtitle="Track upcoming visits, manage active bookings, and review past work."
          actions={
            <Link
              href="/client/workers"
              className="inline-flex items-center gap-2 h-10 px-4 rounded-[10px] bg-[#0F291E] hover:bg-[#1B4332] text-white text-[13.5px] font-medium transition-colors"
            >
              <Search className="w-4 h-4" strokeWidth={1.75} />
              <span>Book a service</span>
            </Link>
          }
        />

        <ClientServicesView
          ongoing={ongoingServices}
          history={historyServices}
          cancelled={cancelledServices}
          workerMap={workerMap}
        />
      </div>
    </div>
  );
}
