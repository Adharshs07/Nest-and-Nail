import React from "react";
import Link from "next/link";
import {
  getClientScheduledMeetingsAction,
  getClientMeetingsHistoryAction,
} from "@/app/actions/client/meeting-actions";
import { getWorkerDetailAction } from "@/app/actions/client/view-worker-actions";
import ClientMeetingsView from "./ClientMeetingsView";
import { ListingHeader } from "@/app/components/shared/ListingHeader";
import { Search } from "lucide-react";
import { User } from "@/shared/types/userTypes";

export const metadata = {
  title: "My Meetings",
};

export default async function ClientMeetingsPage() {
  const [scheduledRes, historyRes] = await Promise.all([
    getClientScheduledMeetingsAction(),
    getClientMeetingsHistoryAction(),
  ]);

  const scheduledMeetings =
    scheduledRes.success && scheduledRes.data ? scheduledRes.data : [];
  const historyMeetings =
    historyRes.success && historyRes.data ? historyRes.data : [];

  const allMeetings = [...scheduledMeetings, ...historyMeetings];
  const uniqueWorkerIds = Array.from(
    new Set(allMeetings.map((s) => s.workerId))
  );

  const workerResponses = await Promise.all(
    uniqueWorkerIds.map((id) => getWorkerDetailAction(id))
  );

  const workerMap: Record<string, Partial<User>> = {};
  workerResponses.forEach((res) => {
    if (res.success && res.data) {
      workerMap[res.data.id || res.data.userId || ""] = res.data;
    }
  });

  return (
    <div className="min-h-screen bg-[#F8F7F4] py-8 sm:py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        <ListingHeader
          eyebrow="Video Consultations"
          title="My meetings"
          subtitle="Manage your upcoming and past 15-minute consultations with professionals."
          actions={
            <Link
              href="/client/workers"
              className="inline-flex items-center gap-2 h-10 px-4 rounded-[10px] bg-[#0F291E] hover:bg-[#1B4332] text-white text-[13.5px] font-medium transition-colors"
            >
              <Search className="w-4 h-4" strokeWidth={1.75} />
              <span>Book consultation</span>
            </Link>
          }
        />

        <ClientMeetingsView
          scheduled={scheduledMeetings}
          history={historyMeetings}
          workerMap={workerMap}
        />
      </div>
    </div>
  );
}
