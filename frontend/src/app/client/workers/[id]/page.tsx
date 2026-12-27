import React from "react";
import Link from "next/link";
import { getWorkerDetailAction } from "@/app/actions/client/view-worker-actions";
import {
  ChevronLeft,
  Calendar,
  Video,
  Star,
  ShieldCheck,
  Award,
  Briefcase,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
} from "lucide-react";
import { VerificationStatus } from "@/shared/enums/authEnums";
import { SLOT_PRICES, SlotType } from "@/shared/types/serviceTypes";
import {
  formatMemberSince,
  formatShortDate,
  formatLabel,
  getGeneralLocality,
  resolveMediaUrl,
} from "@/lib/format";
import { WorkerAvatar } from "@/app/components/shared/WorkerAvatar";
import { RatingDisplay } from "@/app/components/shared/RatingDisplay";
import { DistanceIndicator } from "@/app/components/shared/DistanceIndicator";
import { StatusBadge } from "@/app/components/shared/StatusBadge";
import { EmptyState } from "@/app/components/shared/EmptyState";
import { WorkerPortfolioGrid } from "./WorkerPortfolioGrid";

export default async function WorkerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { success, data: worker, error } = await getWorkerDetailAction(id);

  if (error || !success || !worker) {
    return (
      <div className="min-h-[70vh] bg-[#F8F7F4] flex items-center justify-center p-6">
        <div className="max-w-md w-full">
          <EmptyState
            icon={<XCircle className="w-6 h-6 text-[#B42318]" strokeWidth={1.75} />}
            title="Professional not found"
            description="This profile may have been removed or is currently unavailable."
            action={
              <Link
                href="/client/workers"
                className="inline-flex items-center gap-2 h-10 px-5 rounded-[10px] bg-[#0F291E] text-white text-[14px] font-medium hover:bg-[#1B4332] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
                Back to professionals
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const workerId = worker.userId || worker.id;
  const isVerified = worker.isVerified === VerificationStatus.VERIFIED;
  const canBook =
    worker.canAcceptBookings !== false && !worker.isBlocked && !worker.isSuspended;
  const locality = getGeneralLocality(worker.address);
  const memberSince = formatMemberSince(worker.createdAt) || "Recently";
  const primaryProfession =
    worker.categories && worker.categories.length > 0
      ? formatLabel(worker.categories[0])
      : worker.skills && worker.skills.length > 0
        ? worker.skills[0]
        : "Home Service Professional";

  const portfolioPhotos = (worker.workPhotos || [])
    .map((photo) => resolveMediaUrl(photo))
    .filter((u): u is string => Boolean(u));

  const excludedServices = (worker.excludedServices || []).flatMap((service) => {
    try {
      if (
        typeof service === "string" &&
        service.startsWith("[") &&
        service.endsWith("]")
      ) {
        const parsed = JSON.parse(service);
        return Array.isArray(parsed) ? parsed : [service];
      }
      return [service];
    } catch {
      return [service];
    }
  });

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#18221D] pb-24 lg:pb-14">
      {/* Subtle Forest Header Band */}
      <div className="relative bg-[#0F291E] overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 texture-architectural-dark opacity-45 pointer-events-none"
        />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-20 relative z-10">
          <Link
            href="/client/workers"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-white/80 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
            Back to professionals
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* ─── LEFT / MAIN COLUMN (8 cols) ─── */}
          <div className="lg:col-span-8 flex flex-col gap-5">
            {/* Identity Header Card */}
            <section className="bg-white border border-[#E3E7E2] rounded-2xl p-6 sm:p-8 shadow-[0_1px_2px_rgba(15,41,30,0.03)]">
              <div className="flex flex-col sm:flex-row gap-5 sm:gap-6 items-start">
                <WorkerAvatar
                  profileImageUrl={worker.profileImageUrl}
                  profilePictureUrl={worker.profilePictureUrl}
                  name={worker.name}
                  size="2xl"
                  shape="rounded"
                  isOnline={worker.isOnline}
                  showOnlineIndicator
                />

                <div className="flex-1 min-w-0 space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="font-heading text-[26px] sm:text-[30px] font-semibold tracking-[-0.025em] text-[#0F291E] leading-tight">
                      {worker.name}
                    </h1>
                    {isVerified && (
                      <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#14532D] bg-[#E6F4EC] border border-[#BCE0C9] rounded-full px-2.5 py-0.5">
                        <ShieldCheck className="w-3.5 h-3.5" strokeWidth={2} />
                        Verified
                      </span>
                    )}
                    <StatusBadge
                      status={worker.isOnline ? "ONLINE" : "OFFLINE"}
                      showIcon={false}
                      showDot
                    />
                  </div>

                  <div className="flex items-center gap-2 text-[15px] text-[#18221D] font-medium">
                    <Briefcase
                      className="w-4 h-4 text-[#2D6A4F]"
                      strokeWidth={1.75}
                    />
                    <span>{primaryProfession}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                    <RatingDisplay
                      rating={worker.rating}
                      totalRatings={worker.totalRatings}
                      size="md"
                    />
                    <DistanceIndicator
                      locality={locality}
                      distanceMeters={worker.distance}
                      variant="inline"
                    />
                  </div>
                </div>
              </div>

              {/* Honest Key Metrics Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-7 pt-6 border-t border-[#E3E7E2]">
                <div>
                  <p className="text-[12px] text-[#66736B] font-medium">
                    Jobs this week
                  </p>
                  <p className="font-heading text-[20px] font-semibold text-[#0F291E] mt-0.5 tabular-nums">
                    {worker.weeklyJobCount ?? 0}
                  </p>
                </div>
                <div>
                  <p className="text-[12px] text-[#66736B] font-medium">
                    Member since
                  </p>
                  <p className="font-heading text-[20px] font-semibold text-[#0F291E] mt-0.5">
                    {memberSince}
                  </p>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <p className="text-[12px] text-[#66736B] font-medium">
                    Verification
                  </p>
                  <p className="font-heading text-[20px] font-semibold text-[#0F291E] mt-0.5 capitalize">
                    {worker.isVerified.replace(/_/g, " ").toLowerCase()}
                  </p>
                </div>
              </div>
            </section>

            {/* Expertise & Skills */}
            <section className="bg-white border border-[#E3E7E2] rounded-2xl p-6 sm:p-7 space-y-6">
              <div className="flex items-center gap-2.5">
                <Award className="w-5 h-5 text-[#B89B72]" strokeWidth={1.75} />
                <h2 className="font-heading text-[19px] font-semibold text-[#0F291E]">
                  Expertise &amp; skills
                </h2>
              </div>

              <div className="space-y-5">
                <div>
                  <h3 className="text-[12.5px] font-medium text-[#66736B] mb-2.5">
                    Service categories
                  </h3>
                  {worker.categories && worker.categories.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {worker.categories.map((cat, idx) => (
                        <span
                          key={`${cat}-${idx}`}
                          className="px-3 py-1.5 rounded-full bg-[#E8EFE9] text-[#0F291E] border border-[#C9D8CC] text-[13px] font-medium"
                        >
                          {formatLabel(cat)}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[14px] text-[#66736B]">
                      No categories listed.
                    </p>
                  )}
                </div>

                <div>
                  <h3 className="text-[12.5px] font-medium text-[#66736B] mb-2.5">
                    Primary skills
                  </h3>
                  {worker.skills && worker.skills.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {worker.skills.map((skill, idx) => (
                        <span
                          key={`${skill}-${idx}`}
                          className="px-3 py-1.5 rounded-lg bg-[#F8F7F4] border border-[#E3E7E2] text-[13px] font-medium text-[#18221D]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[14px] text-[#66736B]">
                      No skills listed yet.
                    </p>
                  )}
                </div>

                {excludedServices.length > 0 && (
                  <div>
                    <h3 className="text-[12.5px] font-medium text-[#B42318] mb-2.5">
                      Services not offered
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {excludedServices.map((service, idx) => (
                        <span
                          key={`${service}-${idx}`}
                          className="px-3 py-1 rounded-lg bg-[#FEF3F2] border border-[#F8D0CB] text-[13px] font-medium text-[#B42318]"
                        >
                          {service}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {worker.certificates && worker.certificates.length > 0 && (
                  <div className="flex items-center gap-2 pt-2 border-t border-[#E3E7E2] text-[13.5px] text-[#1B4332]">
                    <Award className="w-4 h-4 text-[#B89B72]" strokeWidth={1.75} />
                    <span>
                      {worker.certificates.length}{" "}
                      {worker.certificates.length === 1
                        ? "certificate"
                        : "certificates"}{" "}
                      submitted for verification.
                    </span>
                  </div>
                )}
              </div>
            </section>

            {/* Work Portfolio */}
            {portfolioPhotos.length > 0 && (
              <section className="bg-white border border-[#E3E7E2] rounded-2xl p-6 sm:p-7 space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Briefcase
                      className="w-5 h-5 text-[#2D6A4F]"
                      strokeWidth={1.75}
                    />
                    <h2 className="font-heading text-[19px] font-semibold text-[#0F291E]">
                      Work portfolio
                    </h2>
                  </div>
                  <span className="text-[12.5px] font-medium text-[#66736B]">
                    {portfolioPhotos.length}{" "}
                    {portfolioPhotos.length === 1 ? "photo" : "photos"}
                  </span>
                </div>

                <WorkerPortfolioGrid
                  photos={portfolioPhotos}
                  workerName={worker.name}
                />
              </section>
            )}

            {/* Ratings & Reviews */}
            <section className="bg-white border border-[#E3E7E2] rounded-2xl p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Star
                    className="w-5 h-5 text-[#B89B72] fill-[#B89B72]"
                    strokeWidth={1.75}
                  />
                  <h2 className="font-heading text-[19px] font-semibold text-[#0F291E]">
                    Ratings &amp; reviews
                  </h2>
                </div>
                <RatingDisplay
                  rating={worker.rating}
                  totalRatings={worker.totalRatings}
                  size="sm"
                />
              </div>

              {worker.reviews && worker.reviews.length > 0 ? (
                <div className="divide-y divide-[#E3E7E2]">
                  {worker.reviews.map((rev, idx) => (
                    <article key={idx} className="py-5 first:pt-1 last:pb-1">
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-[#E8EFE9] text-[#0F291E] flex items-center justify-center text-[12px] font-semibold shrink-0">
                            {rev.clientName?.charAt(0).toUpperCase() || "C"}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[14px] font-medium text-[#18221D] truncate">
                              {rev.clientName || "Homeowner"}
                            </p>
                            <p className="text-[12px] text-[#66736B]">
                              {formatShortDate(rev.createdAt)}
                            </p>
                          </div>
                        </div>

                        <div
                          className="flex items-center gap-0.5 shrink-0"
                          aria-label={`${rev.rating} out of 5 stars`}
                        >
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3.5 h-3.5 ${
                                i < rev.rating
                                  ? "text-[#B89B72] fill-[#B89B72]"
                                  : "text-[#DCE2DD] fill-[#DCE2DD]"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-[14px] text-[#18221D]/90 leading-relaxed pl-[42px]">
                        {rev.review || "Rated without written comment."}
                      </p>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="text-[14px] text-[#66736B] py-4">
                  No reviews yet for this professional.
                </p>
              )}
            </section>
          </div>

          {/* ─── RIGHT / STICKY BOOKING PANEL (4 cols) ─── */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <div className="bg-white border border-[#E3E7E2] rounded-2xl p-6 shadow-[0_8px_24px_-16px_rgba(15,41,30,0.12)] space-y-5">
              <div>
                <p className="text-[12px] font-medium text-[#66736B] mb-2">
                  Standard platform rates
                </p>
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[14px]">
                    <span className="text-[#66736B]">Half day (Morning / Evening)</span>
                    <span className="font-heading font-semibold text-[#0F291E] tabular-nums">
                      ₹{SLOT_PRICES[SlotType.MORNING_HALF].toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[14px]">
                    <span className="text-[#66736B]">Full day</span>
                    <span className="font-heading font-semibold text-[#0F291E] tabular-nums">
                      ₹{SLOT_PRICES[SlotType.FULL_DAY].toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[14px] pt-2 border-t border-[#E3E7E2]">
                    <span className="text-[#66736B]">Video consultation (15 min)</span>
                    <span className="font-heading font-semibold text-[#0F291E] tabular-nums">
                      ₹{SLOT_PRICES[SlotType.VIDEO_SLOT_1].toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-[10px] bg-[#F8F7F4] border border-[#E3E7E2] px-3.5 py-2.5 text-[13px]">
                {canBook ? (
                  <>
                    <CheckCircle2
                      className="w-4 h-4 text-[#2D6A4F] shrink-0"
                      strokeWidth={2}
                    />
                    <span className="font-medium text-[#1B4332]">
                      Eligible to accept new bookings
                    </span>
                  </>
                ) : (
                  <>
                    <AlertCircle
                      className="w-4 h-4 text-[#9A6315] shrink-0"
                      strokeWidth={2}
                    />
                    <span className="font-medium text-[#9A6315]">
                      Not accepting bookings right now
                    </span>
                  </>
                )}
              </div>

              <div className="space-y-2.5">
                {canBook ? (
                  <Link
                    href={`/client/workers/${workerId}/book`}
                    className="w-full h-[50px] px-5 rounded-[11px] bg-[#0F291E] hover:bg-[#1B4332] text-white font-medium text-[15px] inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <Calendar className="w-4 h-4" strokeWidth={1.75} />
                    <span>Book service</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full h-[50px] px-5 rounded-[11px] bg-[#F2F4F1] text-[#8E9A92] border border-[#E3E7E2] font-medium text-[15px] inline-flex items-center justify-center gap-2 cursor-not-allowed"
                  >
                    <Calendar className="w-4 h-4" strokeWidth={1.75} />
                    <span>Unavailable</span>
                  </button>
                )}

                <Link
                  href={`/client/workers/${workerId}/meeting`}
                  className="w-full h-[46px] px-5 rounded-[11px] bg-white border border-[#E3E7E2] hover:bg-[#E8EFE9]/60 hover:border-[#C5CEC7] text-[#18221D] font-medium text-[14px] inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Video className="w-4 h-4 text-[#2D6A4F]" strokeWidth={1.75} />
                  <span>Schedule video consultation</span>
                </Link>
              </div>

              <p className="text-[12px] text-[#66736B] leading-relaxed flex items-start gap-2">
                <Clock className="w-3.5 h-3.5 shrink-0 mt-0.5" strokeWidth={1.75} />
                <span>
                  Exact contact details and address are shared securely only
                  after booking confirmation.
                </span>
              </p>
            </div>
          </aside>
        </div>
      </div>

      {/* Sticky Mobile Bottom Booking Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/96 backdrop-blur-md border-t border-[#E3E7E2] px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-[11.5px] text-[#66736B] leading-tight">
            Starting from
          </p>
          <p className="font-heading text-[18px] font-semibold text-[#0F291E] tabular-nums">
            ₹{SLOT_PRICES[SlotType.MORNING_HALF].toLocaleString("en-IN")}
            <span className="text-[12px] font-normal text-[#66736B] ml-1">
              / half day
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/client/workers/${workerId}/meeting`}
            aria-label="Schedule call"
            className="h-11 w-11 rounded-[10px] border border-[#E3E7E2] bg-white text-[#0F291E] inline-flex items-center justify-center"
          >
            <Video className="w-4 h-4" strokeWidth={1.75} />
          </Link>
          {canBook ? (
            <Link
              href={`/client/workers/${workerId}/book`}
              className="h-11 px-5 rounded-[10px] bg-[#0F291E] text-white text-[14px] font-medium inline-flex items-center justify-center"
            >
              Book service
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="h-11 px-5 rounded-[10px] bg-[#F2F4F1] text-[#8E9A92] text-[14px] font-medium"
            >
              Unavailable
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
