"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Menu,
  X,
  User,
  LogOut,
  ChevronDown,
  Hammer,
} from "lucide-react";
import { BrandLogo } from "@/app/components/shared/BrandLogo";
import { logoutAction } from "@/app/actions/authentication/logout-actions";
import { useUserStore } from "@/store/userStore";
import Link from "next/link";
import { changeRoleAction } from "@/app/actions/users/change-role-action";
import WorkerVerificationFlow from "../../../client/(home)/DocumentsUpload";
import { VerificationStatus } from "@/shared/enums/authEnums";
import toast from "react-hot-toast";
import { useRouter, usePathname } from "next/navigation";
import SwitchRoleConfirmationModal from "./SwitchRoleConfirmationModal";
import { Spinner } from "@/app/components/ui/spinner";
import NotificationBell from "./NotificationBell";
import { WorkerAvatar } from "@/app/components/shared/WorkerAvatar";

const ClientHeader: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isTogglingRole, setIsTogglingRole] = useState(false);
  const [isSwitchRoleModalOpen, setIsSwitchRoleModalOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

  const router = useRouter();
  const pathname = usePathname();

  const [isWorkerFlowOpen, setIsWorkerFlowOpen] = useState(false);

  const userMenuRef = useRef<HTMLDivElement>(null);
  const { user: currentUser, setUser, _hasHydrated } = useUserStore();

  const userMode = (currentUser?.role as "client" | "worker") || "client";

  const verificationStatus: VerificationStatus =
    currentUser?.isVerified ?? VerificationStatus.NOT_VERIFIED;

  const isVerified = verificationStatus === VerificationStatus.VERIFIED;
  const isPending = verificationStatus === VerificationStatus.PENDING;

  const profileHref =
    userMode === "worker" ? "/worker/profile" : "/client/profile";



  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      toast.loading("Logging out...", { id: "logout" });
      await logoutAction();
      toast.success("Logged out successfully", { id: "logout" });
      setIsUserMenuOpen(false);
      window.location.replace("/login");
    } catch (error) {
      toast.error("Logout failed");
      console.error("Logout failed", error);
    }
  };

  let buttonPlaceHolder = "";

  if (
    currentUser?.documents?.length !== 0 &&
    currentUser?.isVerified !== "VERIFIED"
  ) {
    buttonPlaceHolder = "Re-apply";
  } else {
    buttonPlaceHolder = "Become a worker";
  }

  const toggleUserMode = () => {
    if (!currentUser || isTogglingRole) return;
    setIsSwitchRoleModalOpen(true);
  };

  const handleConfirmSwitchRole = async () => {
    if (!currentUser) return;

    const newMode: "client" | "worker" =
      userMode === "client" ? "worker" : "client";

    setIsTogglingRole(true);
    setIsSwitchRoleModalOpen(false); // Close modal immediately or keep open until finish? Usually close first for better UX with a loading toast if needed, but here we have isTogglingRole loading state on the UI.
    // Actually, let's close it after setting loading state so the specific toggle UI shows loading.

    try {
      const updatedUser = await changeRoleAction(newMode);
      setUser({
        ...currentUser,
        role: updatedUser.role,
      });
      router.refresh();
      toast.success(`Switched to ${newMode} mode`);
    } catch (err) {
      console.error("Failed to toggle user mode:", err);
      toast.error("Failed to switch role");
    } finally {
      setIsTogglingRole(false);
    }
  };

  const homeHref =
    currentUser?.role === "worker"
      ? "/worker"
      : currentUser?.role === "client"
        ? "/client"
        : "/";

  return (
    <>
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#E3E7E2] transition-all duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative flex justify-between items-center h-20">
            {/* LEFT: Shared BrandLogo */}
            <Link
              href={homeHref}
              className="flex-shrink-0 inline-flex items-center mr-4 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F]/30 hover:opacity-90 transition-opacity"
              aria-label="Nest & Nail Home"
            >
              <BrandLogo variant="dark" size="md" framed />
            </Link>

            {/* CENTER: Navigation Links */}
            {!_hasHydrated ? (
              <div className="hidden md:flex items-center justify-center absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />
            ) : (
              <div className="hidden md:flex items-center gap-8 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                {userMode === "worker" && (
                  <Link
                    href="/worker/ongoing"
                    className={`text-[14px] font-medium transition-colors py-1 border-b-2 ${
                      pathname?.startsWith("/worker/ongoing")
                        ? "text-[#0F291E] border-[#B89B72]"
                        : "text-[#66736B] border-transparent hover:text-[#0F291E]"
                    }`}
                  >
                    Ongoing
                  </Link>
                )}
                {userMode === "worker" && (
                  <Link
                    href="/worker"
                    className={`text-[14px] font-medium transition-colors py-1 border-b-2 ${
                      pathname === "/worker"
                        ? "text-[#0F291E] border-[#B89B72]"
                        : "text-[#66736B] border-transparent hover:text-[#0F291E]"
                    }`}
                  >
                    Dashboard
                  </Link>
                )}
                {userMode !== "worker" && (
                  <Link
                    href="/client/workers"
                    className={`text-[14px] font-medium transition-colors py-1 border-b-2 ${
                      pathname?.startsWith("/client/workers")
                        ? "text-[#0F291E] border-[#B89B72]"
                        : "text-[#66736B] border-transparent hover:text-[#0F291E]"
                    }`}
                  >
                    Workers
                  </Link>
                )}
                {userMode === "worker" && (
                  <Link
                    href="/worker/services"
                    className={`text-[14px] font-medium transition-colors py-1 border-b-2 ${
                      pathname?.startsWith("/worker/services")
                        ? "text-[#0F291E] border-[#B89B72]"
                        : "text-[#66736B] border-transparent hover:text-[#0F291E]"
                    }`}
                  >
                    Services
                  </Link>
                )}
                {userMode !== "worker" && (
                  <Link
                    href="/client/services"
                    className={`text-[14px] font-medium transition-colors py-1 border-b-2 ${
                      pathname?.startsWith("/client/services")
                        ? "text-[#0F291E] border-[#B89B72]"
                        : "text-[#66736B] border-transparent hover:text-[#0F291E]"
                    }`}
                  >
                    Services
                  </Link>
                )}
                {userMode === "worker" && (
                  <Link
                    href="/worker/meetings"
                    className={`text-[14px] font-medium transition-colors py-1 border-b-2 ${
                      pathname?.startsWith("/worker/meetings")
                        ? "text-[#0F291E] border-[#B89B72]"
                        : "text-[#66736B] border-transparent hover:text-[#0F291E]"
                    }`}
                  >
                    Meetings
                  </Link>
                )}
                {userMode !== "worker" && (
                  <Link
                    href="/client/meetings"
                    className={`text-[14px] font-medium transition-colors py-1 border-b-2 ${
                      pathname?.startsWith("/client/meetings")
                        ? "text-[#0F291E] border-[#B89B72]"
                        : "text-[#66736B] border-transparent hover:text-[#0F291E]"
                    }`}
                  >
                    Meetings
                  </Link>
                )}
              </div>
            )}

            {/* RIGHT: Toggle + User Menu */}
            {!_hasHydrated ? (
              <div className="hidden md:flex items-center gap-4 flex-shrink-0">
                <Spinner className="text-[#1B4332]" />
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-4 flex-shrink-0">
                {/* If NOT verified -> show Become a Worker button */}
                {!isVerified && !isPending && (
                  <button
                    type="button"
                    onClick={() => setIsWorkerFlowOpen(true)}
                    className="flex items-center gap-2 bg-[#1B4332] text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-[#153426] transition-colors shadow-sm"
                  >
                    {buttonPlaceHolder}
                  </button>
                )}

                {/* If verification is PENDING -> show disabled status */}
                {isPending && (
                  <button
                    type="button"
                    disabled
                    className="flex items-center gap-2 bg-amber-50 text-amber-700 px-4 py-2 rounded-full text-xs font-semibold border border-amber-200 cursor-not-allowed"
                  >
                    <Hammer size={14} />
                    Verification Pending
                  </button>
                )}

                {/* If VERIFIED -> show client/worker toggle */}
                {isVerified && (
                  <div
                    onClick={toggleUserMode}
                    className={`relative flex items-center bg-gray-100 rounded-full p-1 w-32 h-10 border border-gray-200 shadow-inner ${
                      isTogglingRole
                        ? "opacity-50 cursor-wait"
                        : "cursor-pointer"
                    }`}
                  >
                    <div
                      className={`absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-full shadow-xs transition-all duration-250 ease-out ${
                        userMode === "client"
                          ? "left-1 bg-[#0F291E]"
                          : "left-[calc(50%)] bg-[#2D6A4F]"
                      }`}
                    />
                    <div
                      className={`flex-1 z-10 text-center text-xs font-bold ${
                        userMode === "client" ? "text-white" : "text-gray-500"
                      }`}
                    >
                      Client
                    </div>
                    <div
                      className={`flex-1 z-10 text-center text-xs font-bold ${
                        userMode === "worker" ? "text-white" : "text-gray-500"
                      }`}
                    >
                      Worker
                    </div>
                  </div>
                )}
                <div className="h-6 w-px bg-gray-200 mx-2" />

                {/* Notification Bell */}
                <NotificationBell />

                {/* User dropdown */}
                <div className="relative" ref={userMenuRef}>
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-gray-200 hover:border-[#1B4332] hover:bg-gray-50 transition-all group"
                  >
                    {userMode === "worker" ? (
                      <WorkerAvatar
                        profileImageUrl={currentUser?.profileImageUrl}
                        profilePictureUrl={currentUser?.profilePictureUrl}
                        name={currentUser?.name || "Worker"}
                        size="xs"
                        shape="circle"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-[#0F291E] text-white flex items-center justify-center overflow-hidden">
                        {currentUser?.profileImageUrl && !imageError ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={currentUser.profileImageUrl}
                            alt={currentUser.name || "User"}
                            className="w-full h-full object-cover"
                            onError={() => setImageError(true)}
                          />
                        ) : (
                          <span className="font-semibold text-xs">
                            {currentUser?.name?.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                    )}
                    <span className="text-sm font-semibold text-gray-700 group-hover:text-[#1B4332] max-w-[100px] truncate">
                      {currentUser?.name}
                    </span>
                    <ChevronDown
                      size={16}
                      className={`text-gray-400 transition-transform duration-200 ${
                        isUserMenuOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-3 w-60 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200 origin-top-right ring-1 ring-black/5">
                      <div className="px-4 py-3 border-b border-gray-50 bg-gray-50/50">
                        <p className="text-sm font-bold text-gray-800">
                          {currentUser?.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate capitalize">
                          {currentUser?.role}
                        </p>
                      </div>

                      <div className="p-1.5 space-y-0.5">
                        <Link
                          href={profileHref}
                          className="block"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <div className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-[#1B4332] rounded-lg transition-colors text-left group cursor-pointer">
                            <User
                              size={16}
                              className="text-gray-400 group-hover:text-[#1B4332]"
                            />
                            Profile
                          </div>
                        </Link>
                      </div>

                      <div className="border-t border-gray-100 p-1.5">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-[#B42318] hover:bg-[#FEF3F2] rounded-lg transition-colors text-left group"
                        >
                          <LogOut
                            size={16}
                            className="group-hover:text-red-700"
                          />
                          Log Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Mobile Menu Button */}
            {!_hasHydrated ? null : (
              <div className="flex items-center gap-2 md:hidden ml-auto">
                <NotificationBell />
                <button
                  className="text-[#1B4332] p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                  {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 absolute w-full left-0 z-40 shadow-xl max-h-[90vh] overflow-y-auto divide-y divide-gray-100 animate-in slide-in-from-top-5 duration-200">
            {/* Navigation Links */}
            <div className="px-4 py-4 space-y-3">
              {userMode === "worker" && (
                <Link
                  href="/worker/ongoing"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-lg text-base font-semibold ${
                    pathname?.startsWith("/worker/ongoing")
                      ? "bg-emerald-50 text-[#1B4332]"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  Ongoing
                </Link>
              )}
              {userMode === "worker" && (
                <Link
                  href="/worker"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-lg text-base font-semibold ${
                    pathname === "/worker"
                      ? "bg-emerald-50 text-[#1B4332]"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  Dashboard
                </Link>
              )}
              {userMode !== "worker" && (
                <Link
                  href="/client/workers"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-lg text-base font-semibold ${
                    pathname?.startsWith("/client/workers")
                      ? "bg-emerald-50 text-[#1B4332]"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  Workers
                </Link>
              )}
              {userMode === "worker" ? (
                <Link
                  href="/worker/services"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-lg text-base font-semibold ${
                    pathname?.startsWith("/worker/services")
                      ? "bg-emerald-50 text-[#1B4332]"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  Services
                </Link>
              ) : (
                <Link
                  href="/client/services"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-lg text-base font-semibold ${
                    pathname?.startsWith("/client/services")
                      ? "bg-[#1B4332]/5 text-[#1B4332]"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  Services
                </Link>
              )}
              {userMode === "worker" ? (
                <Link
                  href="/worker/meetings"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-lg text-base font-semibold ${
                    pathname?.startsWith("/worker/meetings")
                      ? "bg-emerald-50 text-[#1B4332]"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  Meetings
                </Link>
              ) : (
                <Link
                  href="/client/meetings"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-lg text-base font-semibold ${
                    pathname?.startsWith("/client/meetings")
                      ? "bg-[#1B4332]/5 text-[#1B4332]"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  Meetings
                </Link>
              )}
            </div>

            {/* Profile Info, Toggles & Buttons */}
            <div className="px-6 py-5 space-y-4">
              {/* User Identity */}
              <div className="flex items-center gap-3">
                {userMode === "worker" ? (
                  <WorkerAvatar
                    profileImageUrl={currentUser?.profileImageUrl}
                    profilePictureUrl={currentUser?.profilePictureUrl}
                    name={currentUser?.name || "Worker"}
                    size="sm"
                    shape="circle"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[#0F291E] text-white flex items-center justify-center overflow-hidden">
                    {currentUser?.profileImageUrl && !imageError ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={currentUser.profileImageUrl}
                        alt={currentUser.name || "User"}
                        className="w-full h-full object-cover"
                        onError={() => setImageError(true)}
                      />
                    ) : (
                      <span className="font-semibold text-sm">
                        {currentUser?.name?.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                )}
                <div>
                  <p className="text-sm font-bold text-gray-800">{currentUser?.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{currentUser?.role}</p>
                </div>
              </div>

              {/* Action: Become Worker / Pending */}
              {!isVerified && !isPending && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsWorkerFlowOpen(true);
                  }}
                  className="w-full flex items-center justify-center gap-2 bg-[#1B4332] text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#153426] transition-colors shadow-sm"
                >
                  {buttonPlaceHolder}
                </button>
              )}
              {isPending && (
                <button
                  type="button"
                  disabled
                  className="w-full flex items-center justify-center gap-2 bg-amber-50 text-amber-700 px-4 py-2.5 rounded-xl text-xs font-semibold border border-amber-200 cursor-not-allowed"
                >
                  <Hammer size={14} />
                  Verification Pending
                </button>
              )}

              {/* Role Toggle for Verified Users */}
              {isVerified && (
                <div className="flex flex-col gap-2 pt-2">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Switch Mode</span>
                  <div
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      toggleUserMode();
                    }}
                    className={`relative flex items-center bg-gray-100 rounded-xl p-1 w-full h-11 border border-gray-200 shadow-inner ${
                      isTogglingRole
                        ? "opacity-50 cursor-wait"
                        : "cursor-pointer"
                    }`}
                  >
                    <div
                      className={`absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-lg shadow-xs transition-all duration-250 ease-out ${
                        userMode === "client"
                          ? "left-1 bg-[#0F291E]"
                          : "left-[calc(50%)] bg-[#2D6A4F]"
                      }`}
                    />
                    <div
                      className={`flex-1 z-10 text-center text-xs font-bold ${
                        userMode === "client" ? "text-white" : "text-gray-500"
                      }`}
                    >
                      Client
                    </div>
                    <div
                      className={`flex-1 z-10 text-center text-xs font-bold ${
                        userMode === "worker" ? "text-white" : "text-gray-500"
                      }`}
                    >
                      Worker
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Logout and Profile */}
            <div className="px-6 py-4 space-y-2">
              <Link
                href={profileHref}
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 rounded-lg"
              >
                <User size={16} className="text-gray-400" />
                View Profile
              </Link>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm font-semibold text-[#B42318] hover:bg-[#FEF3F2] rounded-lg text-left"
              >
                <LogOut size={16} />
                Log Out
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* 🔥 Worker modal mounted here so it overlays whole screen */}
      <WorkerVerificationFlow
        isOpen={isWorkerFlowOpen}
        onClose={() => setIsWorkerFlowOpen(false)}
      />

      <SwitchRoleConfirmationModal
        isOpen={isSwitchRoleModalOpen}
        onClose={() => setIsSwitchRoleModalOpen(false)}
        onConfirm={handleConfirmSwitchRole}
        targetRole={userMode === "client" ? "worker" : "client"}
      />
    </>
  );
};

export default ClientHeader;
