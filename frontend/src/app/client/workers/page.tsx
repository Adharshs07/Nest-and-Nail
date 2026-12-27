import React, { Suspense } from "react";
import Link from "next/link";
import { getAvailableWorkersAction } from "@/app/actions/client/view-worker-actions";
import { getAllCategoriesAction } from "@/app/actions/admin/category-actions";
import WorkerCard from "./WorkerCard";
import WorkerSidebar from "./WorkerSidebar";
import WorkerSearchBar from "./WorkerSearchBar";
import WorkersPagination from "./WorkersPagination";
import WorkerSort from "./WorkerSort";
import { ListingHeader } from "@/app/components/shared/ListingHeader";
import { EmptyState } from "@/app/components/shared/EmptyState";
import { WorkerCardSkeleton } from "@/app/components/shared/Skeletons";
import { formatLabel } from "@/lib/format";
import { Briefcase, MapPin, AlertTriangle, X } from "lucide-react";
import { User } from "@/shared/types/userTypes";
import { Category } from "@/shared/types/categoryTypes";

const PAGE_SIZE = 6;

interface SearchParams {
  category?: string;
  lat?: string;
  lng?: string;
  search?: string;
  isOnline?: string;
  page?: string;
  sort?: string;
  [key: string]: string | string[] | undefined;
}

export default async function WorkersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;

  const pick = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v[0] : v;
  const category = pick(sp.category);
  const latStr = pick(sp.lat);
  const lngStr = pick(sp.lng);
  const lat = latStr ? parseFloat(latStr) : undefined;
  const lng = lngStr ? parseFloat(lngStr) : undefined;
  const search = pick(sp.search);
  const isOnline = pick(sp.isOnline) === "true" ? true : undefined;
  const currentPage = Math.max(1, parseInt(pick(sp.page) || "1", 10));
  const sort = pick(sp.sort);

  const [workersResult, categoriesResult] = await Promise.all([
    getAvailableWorkersAction(
      category,
      lat,
      lng,
      search,
      isOnline,
      currentPage,
      PAGE_SIZE,
      sort
    ),
    getAllCategoriesAction(),
  ]);

  const { success, workers: allWorkers, total = 0, error } = workersResult;
  const categories: Category[] =
    categoriesResult.success && categoriesResult.payload
      ? (categoriesResult.payload.categories || []).filter(
          (c: Category) => c.isActive
        )
      : [];

  const workers = [...(allWorkers ?? [])];
  const totalPages = Math.ceil(total / PAGE_SIZE);
  const safePage = currentPage;
  const hasLocation = lat !== undefined && lng !== undefined && !Number.isNaN(lat) && !Number.isNaN(lng);

  // Build helper URLs for removing individual filter chips while keeping other state
  const buildHrefWithout = (keys: string[]) => {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (latStr) params.set("lat", latStr);
    if (lngStr) params.set("lng", lngStr);
    if (search) params.set("search", search);
    if (isOnline) params.set("isOnline", "true");
    if (sort) params.set("sort", sort);
    keys.forEach((k) => params.delete(k));
    const qs = params.toString();
    return qs ? `/client/workers?${qs}` : "/client/workers";
  };

  const activeChips: { label: string; href: string }[] = [];
  if (category) {
    activeChips.push({
      label: formatLabel(category),
      href: buildHrefWithout(["category"]),
    });
  }
  if (search) {
    activeChips.push({
      label: `"${search}"`,
      href: buildHrefWithout(["search"]),
    });
  }
  if (isOnline) {
    activeChips.push({
      label: "Online only",
      href: buildHrefWithout(["isOnline"]),
    });
  }
  if (hasLocation) {
    activeChips.push({
      label: `${lat!.toFixed(3)}, ${lng!.toFixed(3)}`,
      href: buildHrefWithout(["lat", "lng"]),
    });
  }

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#18221D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col gap-6">
        {/* Page Header */}
        <ListingHeader
          eyebrow="Marketplace"
          title="Find the right professional"
          subtitle="Discover skilled professionals near you and compare ratings, availability, and distance."
        />

        {/* Search Toolbar */}
        <div className="flex flex-col gap-3">
          <Suspense
            fallback={
              <div className="h-12 bg-white border border-[#E3E7E2] rounded-[12px] animate-pulse" />
            }
          >
            <WorkerSearchBar />
          </Suspense>

          {!hasLocation && (
            <div className="flex items-center gap-2.5 text-[13.5px] text-[#1B4332] bg-[#E8EFE9]/70 border border-[#D4E0D6] rounded-[11px] px-4 py-2.5">
              <MapPin className="w-4 h-4 text-[#2D6A4F] shrink-0" strokeWidth={1.75} />
              <span>
                Set your location in the filters panel to see nearby
                professionals sorted by distance.
              </span>
            </div>
          )}
        </div>

        {/* Main Discovery Layout */}
        <div className="flex flex-col lg:flex-row gap-6 items-start w-full">
          {/* Left Filter Sidebar */}
          <div className="w-full lg:w-[272px] shrink-0 lg:sticky lg:top-24">
            <Suspense
              fallback={
                <div className="h-80 bg-white border border-[#E3E7E2] rounded-2xl animate-pulse" />
              }
            >
              <WorkerSidebar
                categories={categories}
                activeCategory={category}
              />
            </Suspense>
          </div>

          {/* Right Results Column */}
          <div className="flex-1 w-full min-w-0 flex flex-col gap-4">
            {/* Result Count, Active Chips & Sort Toolbar */}
            <div className="bg-white border border-[#E3E7E2] rounded-2xl px-5 py-3.5 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-heading text-[15px] font-semibold text-[#0F291E] tabular-nums">
                    {success
                      ? total > 0
                        ? `${total} ${total === 1 ? "professional" : "professionals"}`
                        : "No matches"
                      : "Loading..."}
                  </span>
                  {success && totalPages > 1 && (
                    <span className="text-[12.5px] text-[#66736B]">
                      · Page {safePage} of {totalPages}
                    </span>
                  )}
                </div>

                <Suspense
                  fallback={
                    <div className="h-9 w-36 bg-[#F1F2EE] rounded-[10px] animate-pulse" />
                  }
                >
                  <WorkerSort />
                </Suspense>
              </div>

              {activeChips.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-[#E3E7E2]/70">
                  {activeChips.map((chip) => (
                    <Link
                      key={chip.label}
                      href={chip.href}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E8EFE9] text-[#0F291E] border border-[#C9D8CC] text-[12px] font-medium hover:bg-[#DCE7DE] transition-colors"
                    >
                      <span>{chip.label}</span>
                      <X className="w-3 h-3" strokeWidth={2} />
                    </Link>
                  ))}
                  <Link
                    href="/client/workers"
                    className="text-[12.5px] font-medium text-[#66736B] hover:text-[#0F291E] underline underline-offset-4 ml-1"
                  >
                    Clear all filters
                  </Link>
                </div>
              )}
            </div>

            {/* Error State */}
            {(error || !success) && (
              <EmptyState
                icon={<AlertTriangle className="w-5 h-5 text-[#B42318]" strokeWidth={1.75} />}
                title="Unable to load professionals"
                description="Something went wrong while fetching available professionals. Please try again."
                action={
                  <Link
                    href="/client/workers"
                    className="inline-flex items-center justify-center h-10 px-5 rounded-[10px] bg-[#0F291E] text-white text-[13.5px] font-medium hover:bg-[#1B4332] transition-colors"
                  >
                    Retry
                  </Link>
                }
              />
            )}

            {/* Empty State */}
            {success && workers.length === 0 && (
              <EmptyState
                icon={<Briefcase className="w-5 h-5" strokeWidth={1.75} />}
                title="No professionals found nearby"
                description="Try changing your location, clearing the search term, or adjusting your filters."
                action={
                  <Link
                    href="/client/workers"
                    className="inline-flex items-center justify-center h-10 px-5 rounded-[10px] bg-[#0F291E] text-white text-[13.5px] font-medium hover:bg-[#1B4332] transition-colors"
                  >
                    Clear filters
                  </Link>
                }
              />
            )}

            {/* Spacious Horizontal Worker Cards */}
            {success && workers.length > 0 && (
              <Suspense
                fallback={
                  <div className="space-y-4">
                    <WorkerCardSkeleton />
                    <WorkerCardSkeleton />
                    <WorkerCardSkeleton />
                  </div>
                }
              >
                <div className="flex flex-col gap-4">
                  {workers.map((worker: User, index: number) => (
                    <WorkerCard
                      key={worker.userId || worker.id || index}
                      worker={worker}
                      index={index}
                    />
                  ))}
                </div>
              </Suspense>
            )}

            {/* Pagination */}
            {success && totalPages > 1 && (
              <WorkersPagination
                currentPage={safePage}
                totalPages={totalPages}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
