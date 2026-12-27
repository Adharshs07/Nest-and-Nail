"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  Calendar,
  Video,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Award,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowUpRight,
} from "lucide-react";
import { User } from "@/shared/types/userTypes";
import { VerificationStatus } from "@/shared/enums/authEnums";
import { SLOT_PRICES, SlotType } from "@/shared/types/serviceTypes";
import {
  formatMemberSince,
  getGeneralLocality,
  resolveMediaUrl,
  formatLabel,
} from "@/lib/format";
import { WorkerAvatar } from "@/app/components/shared/WorkerAvatar";
import { RatingDisplay } from "@/app/components/shared/RatingDisplay";
import { DistanceIndicator } from "@/app/components/shared/DistanceIndicator";
import { PriceDisplay } from "@/app/components/shared/PriceDisplay";
import { ImagePreviewModal } from "@/app/components/shared/ImagePreviewModal";
import { StatusBadge } from "@/app/components/shared/StatusBadge";

interface WorkerCardProps {
  worker: User;
  index?: number;
}

export default function WorkerCard({ worker }: WorkerCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);

  const workerId = worker.userId || worker.id;
  const isVerified = worker.isVerified === VerificationStatus.VERIFIED;
  const canBook =
    worker.canAcceptBookings !== false && !worker.isBlocked && !worker.isSuspended;

  const locality = useMemo(
    () => getGeneralLocality(worker.address),
    [worker.address]
  );

  const memberSince = useMemo(
    () => formatMemberSince(worker.createdAt),
    [worker.createdAt]
  );

  const primaryProfession =
    worker.categories && worker.categories.length > 0
      ? formatLabel(worker.categories[0])
      : worker.skills && worker.skills.length > 0
        ? worker.skills[0]
        : "Home Service Professional";

  const portfolioPhotos = useMemo(() => {
    const raw = worker.workPhotos || [];
    return raw
      .map((url) => resolveMediaUrl(url))
      .filter((u): u is string => Boolean(u));
  }, [worker.workPhotos]);

  const certificatesCount = worker.certificates?.length ?? 0;
  const visibleThumbs = portfolioPhotos.slice(0, 3);
  const extraPhotosCount = Math.max(0, portfolioPhotos.length - 3);

  const hasExtraDetails =
    (worker.skills && worker.skills.length > 4) ||
    (worker.categories && worker.categories.length > 2) ||
    certificatesCount > 0 ||
    (worker.excludedServices && worker.excludedServices.length > 0);

  return (
    <>
      <article className="group bg-white border border-[#E3E7E2] rounded-2xl p-5 sm:p-6 hover:border-[#C7D2C9] hover:shadow-[0_12px_30px_-18px_rgba(15,41,30,0.16)] transition-all duration-200">
        <div className="flex flex-col lg:flex-row gap-5 lg:gap-6">
          {/* ─── LEFT SECTION: Avatar, Status, Portfolio Thumbnails ─── */}
          <div className="flex flex-row lg:flex-col items-start gap-4 lg:w-[136px] shrink-0">
            <Link
              href={`/client/workers/${workerId}`}
              className="block rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F]/40"
              aria-label={`View ${worker.name}'s profile`}
            >
              <WorkerAvatar
                profileImageUrl={worker.profileImageUrl}
                profilePictureUrl={worker.profilePictureUrl}
                name={worker.name}
                size="xl"
                shape="rounded"
                isOnline={worker.isOnline}
                showOnlineIndicator
              />
            </Link>

            <div className="flex flex-col gap-2 min-w-0 lg:w-full">
              {/* Online / Offline — intentionally separate from booking eligibility */}
              <div className="flex flex-wrap items-center gap-1.5">
                <StatusBadge
                  status={worker.isOnline ? "ONLINE" : "OFFLINE"}
                  showIcon={false}
                  showDot
                  size="sm"
                />
                {isVerified && (
                  <span
                    className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#14532D] bg-[#E6F4EC] border border-[#BCE0C9] rounded-full px-2 py-0.5 lg:hidden"
                    title="Identity and documents verified"
                  >
                    <ShieldCheck className="w-3 h-3" strokeWidth={2} />
                    Verified
                  </span>
                )}
              </div>

              {/* Portfolio Preview Thumbnails */}
              {visibleThumbs.length > 0 && (
                <div className="pt-1">
                  <div className="flex items-center gap-1.5">
                    {visibleThumbs.map((photoUrl, idx) => {
                      const isLastWithMore =
                        idx === visibleThumbs.length - 1 && extraPhotosCount > 0;
                      return (
                        <button
                          key={`${photoUrl}-${idx}`}
                          type="button"
                          onClick={() => setPreviewIndex(idx)}
                          aria-label={`Preview work photo ${idx + 1} by ${worker.name}`}
                          className="relative w-10 h-10 rounded-lg overflow-hidden border border-[#E3E7E2] hover:border-[#0F291E] transition-colors cursor-pointer bg-[#E8EFE9] shrink-0"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photoUrl}
                            alt=""
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                          {isLastWithMore && (
                            <span className="absolute inset-0 bg-[#0F291E]/70 text-white text-[11px] font-semibold flex items-center justify-center">
                              +{extraPhotosCount}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ─── CENTER SECTION: Identity, Ratings, Location, Details ─── */}
          <div className="flex-1 min-w-0 flex flex-col gap-3">
            {/* Name & Verification */}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/client/workers/${workerId}`}
                  className="font-heading text-[20px] font-semibold text-[#0F291E] tracking-[-0.02em] hover:text-[#2D6A4F] transition-colors truncate"
                >
                  {worker.name}
                </Link>
                {isVerified && (
                  <span
                    className="hidden lg:inline-flex items-center gap-1 text-[11.5px] font-medium text-[#14532D] bg-[#E6F4EC] border border-[#BCE0C9] rounded-full px-2.5 py-0.5"
                    title="Identity and documents verified"
                  >
                    <ShieldCheck className="w-3 h-3" strokeWidth={2} />
                    Verified
                  </span>
                )}
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13.5px] text-[#66736B]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#18221D]">
                  <Briefcase
                    className="w-3.5 h-3.5 text-[#2D6A4F]"
                    strokeWidth={1.75}
                  />
                  {primaryProfession}
                </span>

                {worker.categories && worker.categories.length > 1 && (
                  <span className="text-[#66736B]">
                    ·{" "}
                    {worker.categories
                      .slice(1, 3)
                      .map((c) => formatLabel(c))
                      .join(", ")}
                    {worker.categories.length > 3
                      ? ` +${worker.categories.length - 3}`
                      : ""}
                  </span>
                )}
              </div>
            </div>

            {/* Rating + Location + Distance */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <RatingDisplay
                rating={worker.rating}
                totalRatings={worker.totalRatings}
                size="sm"
              />
              <DistanceIndicator
                locality={locality}
                distanceMeters={worker.distance}
                variant="inline"
              />
            </div>

            {/* Honest Professional Stats */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] text-[#66736B]">
              {typeof worker.weeklyJobCount === "number" && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#66736B]" strokeWidth={1.75} />
                  <span>
                    <strong className="font-semibold text-[#18221D] tabular-nums">
                      {worker.weeklyJobCount}
                    </strong>{" "}
                    {worker.weeklyJobCount === 1 ? "job" : "jobs"} this week
                  </span>
                </span>
              )}

              {memberSince && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#66736B]" strokeWidth={1.75} />
                  <span>Member since {memberSince}</span>
                </span>
              )}

              {certificatesCount > 0 && (
                <span className="inline-flex items-center gap-1.5 text-[#1B4332]">
                  <Award className="w-3.5 h-3.5 text-[#B89B72]" strokeWidth={1.75} />
                  <span>
                    {certificatesCount}{" "}
                    {certificatesCount === 1 ? "certificate" : "certificates"} on file
                  </span>
                </span>
              )}
            </div>

            {/* Skills (restrained neutral styling — no rainbow badges) */}
            {worker.skills && worker.skills.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {worker.skills.slice(0, 4).map((skill, idx) => (
                  <span
                    key={`${skill}-${idx}`}
                    className="px-2.5 py-1 rounded-md bg-[#F8F7F4] border border-[#E3E7E2] text-[12px] font-medium text-[#18221D]"
                  >
                    {skill}
                  </span>
                ))}
                {worker.skills.length > 4 && !expanded && (
                  <span className="px-2 py-1 text-[12px] font-medium text-[#66736B]">
                    +{worker.skills.length - 4} more
                  </span>
                )}
              </div>
            )}

            {/* Expandable Details */}
            {hasExtraDetails && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  aria-expanded={expanded}
                  className="inline-flex items-center gap-1 text-[13px] font-medium text-[#2D6A4F] hover:text-[#0F291E] transition-colors cursor-pointer"
                >
                  {expanded ? (
                    <>
                      <span>Show less</span>
                      <ChevronUp className="w-3.5 h-3.5" strokeWidth={2} />
                    </>
                  ) : (
                    <>
                      <span>Show more details</span>
                      <ChevronDown className="w-3.5 h-3.5" strokeWidth={2} />
                    </>
                  )}
                </button>

                {expanded && (
                  <div className="mt-3 pt-3 border-t border-[#E3E7E2]/80 space-y-2.5 text-[13px]">
                    {worker.categories && worker.categories.length > 0 && (
                      <div>
                        <span className="font-medium text-[#18221D] mr-2">
                          Categories:
                        </span>
                        <span className="text-[#66736B]">
                          {worker.categories.map((c) => formatLabel(c)).join(", ")}
                        </span>
                      </div>
                    )}

                    {worker.skills && worker.skills.length > 4 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-medium text-[#18221D] mr-1">
                          All skills:
                        </span>
                        {worker.skills.slice(4).map((skill, idx) => (
                          <span
                            key={`more-${skill}-${idx}`}
                            className="px-2.5 py-0.5 rounded-md bg-[#F8F7F4] border border-[#E3E7E2] text-[12px] text-[#18221D]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    {worker.excludedServices && worker.excludedServices.length > 0 && (
                      <div>
                        <span className="font-medium text-[#18221D] mr-2">
                          Not offered:
                        </span>
                        <span className="text-[#66736B]">
                          {worker.excludedServices.join(", ")}
                        </span>
                      </div>
                    )}

                    <p className="text-[12px] text-[#66736B]">
                      Distance is approximate straight-line distance from your
                      selected service location. Exact address is kept private.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ─── RIGHT SECTION: Pricing, Booking Status & Actions ─── */}
          <div className="lg:w-[220px] shrink-0 flex flex-col justify-between gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-[#E3E7E2] lg:pl-6">
            <div className="space-y-2.5">
              {/* Standard Rates */}
              <div>
                <p className="text-[11.5px] font-medium text-[#66736B] mb-1">
                  Standard rates
                </p>
                <div className="flex items-baseline justify-between gap-2">
                  <PriceDisplay
                    amount={SLOT_PRICES[SlotType.MORNING_HALF]}
                    label="/ half day"
                    size="md"
                  />
                </div>
                <div className="text-[12.5px] text-[#66736B] mt-0.5 tabular-nums">
                  Full day:{" "}
                  <span className="font-medium text-[#18221D]">
                    ₹{SLOT_PRICES[SlotType.FULL_DAY].toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              {/* Booking Eligibility (kept distinct from online presence) */}
              <div className="flex items-center gap-1.5 text-[12.5px]">
                {canBook ? (
                  <>
                    <CheckCircle2
                      className="w-3.5 h-3.5 text-[#2D6A4F] shrink-0"
                      strokeWidth={2}
                    />
                    <span className="text-[#1B4332] font-medium">
                      Accepting bookings
                    </span>
                  </>
                ) : (
                  <>
                    <AlertCircle
                      className="w-3.5 h-3.5 text-[#9A6315] shrink-0"
                      strokeWidth={2}
                    />
                    <span className="text-[#9A6315] font-medium">
                      Currently unavailable
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Action Hierarchy */}
            <div className="flex flex-col gap-2">
              {canBook ? (
                <Link
                  href={`/client/workers/${workerId}/book`}
                  className="h-10 px-4 rounded-[10px] bg-[#0F291E] hover:bg-[#1B4332] text-white text-[13.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Calendar className="w-4 h-4" strokeWidth={1.75} />
                  <span>Book service</span>
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  title="This professional is not accepting new bookings right now"
                  className="h-10 px-4 rounded-[10px] bg-[#F2F4F1] text-[#8E9A92] border border-[#E3E7E2] text-[13.5px] font-medium inline-flex items-center justify-center gap-1.5 cursor-not-allowed"
                >
                  <Calendar className="w-4 h-4" strokeWidth={1.75} />
                  <span>Unavailable</span>
                </button>
              )}

              <Link
                href={`/client/workers/${workerId}/meeting`}
                className="h-9 px-3.5 rounded-[10px] bg-white border border-[#E3E7E2] hover:bg-[#E8EFE9]/60 hover:border-[#C5CEC7] text-[#18221D] text-[13px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Video className="w-3.5 h-3.5 text-[#2D6A4F]" strokeWidth={1.75} />
                <span>Schedule call · ₹{SLOT_PRICES[SlotType.VIDEO_SLOT_1]}</span>
              </Link>

              <Link
                href={`/client/workers/${workerId}`}
                className="pt-1 text-center text-[13px] font-medium text-[#66736B] hover:text-[#0F291E] inline-flex items-center justify-center gap-1 transition-colors"
              >
                <span>View profile</span>
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
              </Link>
            </div>
          </div>
        </div>
      </article>

      {previewIndex !== null && portfolioPhotos.length > 0 && (
        <ImagePreviewModal
          images={portfolioPhotos}
          activeIndex={previewIndex}
          title={`${worker.name} — Work portfolio`}
          onClose={() => setPreviewIndex(null)}
          onChangeIndex={setPreviewIndex}
        />
      )}
    </>
  );
}
