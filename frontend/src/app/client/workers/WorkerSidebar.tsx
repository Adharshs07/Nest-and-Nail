"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useRouter, useSearchParams } from "next/navigation";
import {
  MapPin,
  Navigation,
  Map,
  X,
  Wifi,
  SlidersHorizontal,
  RotateCcw,
  ChevronDown,
} from "lucide-react";
import dynamic from "next/dynamic";
import { Category } from "@/shared/types/categoryTypes";
import { formatLabel } from "@/lib/format";
import toast from "react-hot-toast";

const LocationPicker = dynamic(
  () =>
    import("@/app/components/containers/layout/LocationPicker").then(
      (m) => m.LocationPicker
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[300px] w-full bg-[#E8EFE9]/50 animate-pulse rounded-xl flex items-center justify-center text-sm text-[#66736B]">
        Loading map...
      </div>
    ),
  }
);

interface WorkerSidebarProps {
  categories: Category[];
  activeCategory?: string;
}

export default function WorkerSidebar({
  categories,
  activeCategory,
}: WorkerSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [locationText, setLocationText] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [pendingLat, setPendingLat] = useState<number | null>(null);
  const [pendingLng, setPendingLng] = useState<number | null>(null);
  const [isOnline, setIsOnline] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    document.body.style.overflow = showMap || isDrawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [showMap, isDrawerOpen]);

  useEffect(() => {
    const lat = searchParams.get("lat");
    const lng = searchParams.get("lng");
    setLocationText(
      lat && lng ? `${parseFloat(lat).toFixed(3)}, ${parseFloat(lng).toFixed(3)}` : ""
    );
    setIsOnline(searchParams.get("isOnline") === "true");
  }, [searchParams]);

  const pushParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === null) params.delete(key);
    else params.set(key, value);
    params.delete("page");
    router.push(`?${params.toString()}`);
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    pushParam("category", e.target.value || null);
  };

  const handleOnlineToggle = () => {
    pushParam("isOnline", isOnline ? null : "true");
  };

  const handleClearFilters = () => {
    router.push("/client/workers");
    setIsDrawerOpen(false);
  };

  const handleGps = () => {
    if (!("geolocation" in navigator)) {
      toast.error("Geolocation is not supported by your browser.");
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("lat", coords.latitude.toString());
        params.set("lng", coords.longitude.toString());
        params.delete("page");
        router.push(`?${params.toString()}`);
        setIsLocating(false);
        toast.success("Location updated");
      },
      () => {
        toast.error("Unable to access location. Check browser permissions.");
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  const handleGpsInMap = () => {
    if (!("geolocation" in navigator)) {
      toast.error("Geolocation is not supported by your browser.");
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPendingLat(coords.latitude);
        setPendingLng(coords.longitude);
        setIsLocating(false);
      },
      () => {
        toast.error("Unable to access location. Check browser permissions.");
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  const handleOpenMap = () => {
    const lat = searchParams.get("lat");
    const lng = searchParams.get("lng");
    setPendingLat(lat ? parseFloat(lat) : null);
    setPendingLng(lng ? parseFloat(lng) : null);
    setShowMap(true);
    setIsDrawerOpen(false);
  };

  const handleApplyMap = () => {
    if (pendingLat !== null && pendingLng !== null) {
      const params = new URLSearchParams(searchParams.toString());
      params.set("lat", pendingLat.toString());
      params.set("lng", pendingLng.toString());
      params.delete("page");
      router.push(`?${params.toString()}`);
      toast.success("Service location updated");
    }
    setShowMap(false);
  };

  const handleClearLocation = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("lat");
    params.delete("lng");
    params.delete("page");
    router.push(`?${params.toString()}`);
  };

  const hasActiveFilters = !!(activeCategory || locationText || isOnline);
  const activeCount = [activeCategory, locationText, isOnline].filter(Boolean).length;

  const filterBody = (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[#0F291E] font-heading font-semibold text-[15px]">
          <SlidersHorizontal className="w-4 h-4 text-[#2D6A4F]" strokeWidth={1.75} />
          <span>Filters</span>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="inline-flex items-center gap-1 text-[12.5px] text-[#B42318] hover:text-[#912018] font-medium transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" strokeWidth={2} />
            Reset
          </button>
        )}
      </div>

      <hr className="border-[#E3E7E2]" />

      {/* Category Filter */}
      <div className="flex flex-col gap-2">
        <label
          htmlFor="worker-category-select"
          className="text-[12.5px] font-medium text-[#18221D]"
        >
          Service category
        </label>
        <div className="relative">
          <select
            id="worker-category-select"
            value={activeCategory || ""}
            onChange={handleCategoryChange}
            className="w-full h-11 appearance-none border border-[#E3E7E2] rounded-[10px] pl-3.5 pr-9 text-[14px] text-[#18221D] bg-white outline-none focus:border-[#2D6A4F] focus:ring-[3px] focus:ring-[#2D6A4F]/12 transition-all cursor-pointer"
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {formatLabel(cat.name)}
              </option>
            ))}
          </select>
          <ChevronDown
            className="w-4 h-4 text-[#66736B] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.75}
          />
        </div>
      </div>

      {/* Availability Filter */}
      <div className="flex flex-col gap-2">
        <span className="text-[12.5px] font-medium text-[#18221D]">
          Real-time presence
        </span>
        <button
          type="button"
          onClick={handleOnlineToggle}
          role="switch"
          aria-checked={isOnline}
          className={`flex items-center justify-between w-full h-11 px-3.5 rounded-[10px] border transition-colors cursor-pointer ${
            isOnline
              ? "bg-[#E8EFE9] border-[#0F291E] text-[#0F291E]"
              : "bg-white border-[#E3E7E2] text-[#18221D] hover:border-[#C5CEC7]"
          }`}
        >
          <span className="inline-flex items-center gap-2 text-[13.5px] font-medium">
            <Wifi
              className={`w-4 h-4 ${isOnline ? "text-[#2D6A4F]" : "text-[#66736B]"}`}
              strokeWidth={1.75}
            />
            Online only
          </span>
          <span
            className={`w-9 h-5 rounded-full flex items-center px-0.5 transition-colors ${
              isOnline ? "bg-[#0F291E]" : "bg-[#D5DCD6]"
            }`}
          >
            <span
              className={`w-4 h-4 rounded-full bg-white shadow-xs transition-transform duration-200 ${
                isOnline ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </span>
        </button>
        <p className="text-[11.5px] text-[#66736B] leading-snug">
          Shows who is currently active. Check each card for booking eligibility.
        </p>
      </div>

      <hr className="border-[#E3E7E2]" />

      {/* Location Filter */}
      <div className="flex flex-col gap-3">
        <div>
          <span className="block text-[12.5px] font-medium text-[#18221D]">
            Service location
          </span>
          <p className="text-[12px] text-[#66736B] mt-0.5 leading-snug">
            Used to calculate approximate distance to nearby professionals.
          </p>
        </div>

        {locationText ? (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 bg-[#E8EFE9]/75 border border-[#C9D8CC] rounded-[11px] px-3.5 py-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <MapPin
                  className="w-4 h-4 text-[#0F291E] shrink-0"
                  strokeWidth={1.75}
                />
                <span className="text-[13px] font-medium text-[#0F291E] truncate tabular-nums">
                  {locationText}
                </span>
              </div>
              <button
                type="button"
                onClick={handleClearLocation}
                aria-label="Clear location"
                className="p-1 rounded-md text-[#66736B] hover:text-[#B42318] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
            <button
              type="button"
              onClick={handleOpenMap}
              className="w-full h-9 text-[13px] font-medium text-[#2D6A4F] hover:text-[#0F291E] border border-[#E3E7E2] bg-white rounded-[10px] hover:bg-[#F8F7F4] transition-colors cursor-pointer"
            >
              Change location
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={handleGps}
              disabled={isLocating}
              className="flex items-center justify-center gap-2 h-10 bg-[#0F291E] hover:bg-[#1B4332] text-white rounded-[10px] text-[13.5px] font-medium transition-colors disabled:opacity-60 cursor-pointer"
            >
              {isLocating ? (
                <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Navigation className="w-4 h-4" strokeWidth={1.75} />
              )}
              <span>Use current location</span>
            </button>
            <button
              type="button"
              onClick={handleOpenMap}
              className="flex items-center justify-center gap-2 h-10 bg-white border border-[#E3E7E2] hover:border-[#C5CEC7] hover:bg-[#F8F7F4] rounded-[10px] text-[13.5px] font-medium text-[#18221D] transition-colors cursor-pointer"
            >
              <Map className="w-4 h-4 text-[#2D6A4F]" strokeWidth={1.75} />
              <span>Select on map</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Filter Trigger */}
      <button
        type="button"
        onClick={() => setIsDrawerOpen(true)}
        className="w-full lg:hidden flex items-center justify-between bg-white border border-[#E3E7E2] rounded-[12px] px-4 h-12 hover:border-[#0F291E]/40 transition-colors font-medium text-[14px] text-[#18221D] cursor-pointer"
      >
        <span className="inline-flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#0F291E]" strokeWidth={1.75} />
          Filters &amp; location
        </span>
        {activeCount > 0 && (
          <span className="bg-[#0F291E] text-white text-[11px] font-medium rounded-full px-2 py-0.5 tabular-nums">
            {activeCount}
          </span>
        )}
      </button>

      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-full bg-white border border-[#E3E7E2] rounded-2xl p-6 shadow-[0_1px_2px_rgba(15,41,30,0.03)]">
        {filterBody}
      </aside>

      {/* Mobile Slide-in Drawer */}
      {isMounted &&
        isDrawerOpen &&
        createPortal(
          <div className="fixed inset-0 z-[9990] lg:hidden">
            <div
              className="absolute inset-0 bg-[#0F291E]/45 backdrop-blur-[2px]"
              onClick={() => setIsDrawerOpen(false)}
            />
            <div className="absolute right-0 top-0 bottom-0 w-full max-w-xs bg-white border-l border-[#E3E7E2] shadow-2xl p-6 overflow-y-auto flex flex-col">
              <div className="flex justify-end mb-2">
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  aria-label="Close filters"
                  className="p-2 rounded-lg text-[#66736B] hover:text-[#0F291E] hover:bg-[#E8EFE9]/70"
                >
                  <X className="w-5 h-5" strokeWidth={1.75} />
                </button>
              </div>
              <div className="flex-1">{filterBody}</div>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="mt-6 w-full h-11 rounded-[10px] bg-[#0F291E] text-white font-medium text-[14px]"
              >
                Show results
              </button>
            </div>
          </div>,
          document.body
        )}

      {/* Interactive Map Picker Modal */}
      {isMounted &&
        showMap &&
        createPortal(
          <div
            className="fixed inset-0 z-[9998] flex items-center justify-center p-4 bg-[#0F291E]/55 backdrop-blur-[3px]"
            onClick={() => setShowMap(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Pick service location"
          >
            <div
              className="w-full max-w-xl bg-white border border-[#E3E7E2] rounded-2xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#E3E7E2]">
                <div>
                  <h2 className="font-heading text-[18px] font-semibold text-[#0F291E]">
                    Select service location
                  </h2>
                  <p className="text-[13px] text-[#66736B] mt-0.5">
                    Click anywhere on the map to find professionals nearby.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowMap(false)}
                  aria-label="Close map"
                  className="p-2 hover:bg-[#E8EFE9]/70 rounded-lg text-[#66736B] hover:text-[#0F291E] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>

              <div className="p-4">
                <div className="h-[320px] rounded-xl overflow-hidden border border-[#E3E7E2]">
                  <LocationPicker
                    onLocationSelect={(lat, lng) => {
                      setPendingLat(lat);
                      setPendingLng(lng);
                    }}
                    initialLat={pendingLat ?? undefined}
                    initialLng={pendingLng ?? undefined}
                    flyToLat={pendingLat ?? undefined}
                    flyToLng={pendingLng ?? undefined}
                  />
                </div>
                {pendingLat !== null && pendingLng !== null && (
                  <p className="text-[12.5px] text-center text-[#66736B] mt-2.5 tabular-nums">
                    Selected coordinates:{" "}
                    <span className="font-medium text-[#0F291E]">
                      {pendingLat.toFixed(4)}, {pendingLng.toFixed(4)}
                    </span>
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-[#F8F7F4] border-t border-[#E3E7E2]">
                <button
                  type="button"
                  onClick={handleGpsInMap}
                  disabled={isLocating}
                  className="inline-flex items-center gap-2 h-10 px-4 text-[13.5px] font-medium text-[#0F291E] bg-white border border-[#E3E7E2] hover:bg-[#E8EFE9]/60 rounded-[10px] transition-colors cursor-pointer"
                >
                  {isLocating ? (
                    <span className="w-3.5 h-3.5 border-2 border-[#0F291E] border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Navigation className="w-4 h-4 text-[#2D6A4F]" strokeWidth={1.75} />
                  )}
                  Use GPS
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowMap(false)}
                    className="h-10 px-4 text-[13.5px] font-medium text-[#66736B] hover:text-[#0F291E] rounded-[10px] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleApplyMap}
                    disabled={pendingLat === null}
                    className="h-10 px-5 text-[13.5px] font-medium bg-[#0F291E] hover:bg-[#1B4332] text-white rounded-[10px] disabled:opacity-45 transition-colors cursor-pointer"
                  >
                    Apply location
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
