"use client";

import React, { useState } from "react";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Wrench,
  CreditCard,
  MessageSquare,
  ShieldCheck,
  Wallet,
  LogOut,
  Settings,
  HelpCircle,
  Calendar,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/actions/authentication/logout-actions";
import LogoutConfirmationModal from "./LogoutConfirmationModal";
import { BrandLogo } from "@/app/components/shared/BrandLogo";

const navItems = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    href: "/admin",
  },
  { id: "clients", label: "Clients", icon: Users, href: "/admin/users" },
  {
    id: "categories",
    label: "Categories",
    icon: Briefcase,
    href: "/admin/categories",
  },
  {
    id: "services",
    label: "Services",
    icon: Wrench,
    href: "/admin/services",
  },
  {
    id: "meetings",
    label: "Meetings",
    icon: Calendar,
    href: "/admin/meetings",
  },
  {
    id: "verification",
    label: "Verification",
    icon: ShieldCheck,
    href: "/admin/verification",
  },
  {
    id: "transactions",
    label: "Transactions",
    icon: CreditCard,
    href: "/admin/transactions",
  },
  {
    id: "concerns",
    label: "Concerns",
    icon: MessageSquare,
    href: "/admin/concerns",
  },
  { id: "wallet", label: "Wallet", icon: Wallet, href: "/admin/wallet" },
];

const generalItems = [
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
    href: "/admin/settings",
  },
  { id: "help", label: "Help", icon: HelpCircle, href: "/admin/help" },
];

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
}

export default function Sidebar({ isOpen, toggleSidebar }: SidebarProps) {
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const pathname = usePathname();

  const handleLogout = async () => {
    await logoutAction();
    window.location.replace("/login");
  };

  return (
    <>
      {/* Mobile Overlay */}
      <div
        className={`fixed inset-0 bg-[#0F291E]/35 backdrop-blur-[2px] z-40 transition-opacity duration-200 lg:hidden ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={toggleSidebar}
      />

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 left-0 h-screen z-50 transition-all duration-250 ease-out bg-white border-r border-[#E3E7E2] ${
          isOpen ? "w-68" : "w-0 lg:w-[76px]"
        } flex flex-col overflow-x-hidden shadow-[0_1px_2px_rgba(15,41,30,0.03)]`}
      >
        {/* Content */}
        <div className="relative z-10 flex flex-col h-full">
          {/* Logo Section — uses exact shared BrandLogo symbol & wordmark */}
          <div
            className={`h-20 flex items-center border-b border-[#E3E7E2]/80 transition-all duration-200 ${
              isOpen ? "px-5" : "justify-center px-0"
            }`}
          >
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label={isOpen ? "Collapse sidebar" : "Expand sidebar"}
              className={`flex items-center overflow-hidden rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F]/30 cursor-pointer ${
                isOpen ? "w-full" : "w-auto justify-center"
              }`}
            >
              <BrandLogo
                variant="dark"
                size="md"
                framed
                showWordmark={isOpen}
              />
            </button>
          </div>

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto py-5 px-3 space-y-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {/* Main Menu */}
            <div>
              <p
                className={`text-[11px] font-medium text-[#66736B] tracking-wide mb-2.5 px-3 ${
                  !isOpen ? "lg:hidden" : ""
                }`}
              >
                Menu
              </p>
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      className="block w-full"
                    >
                      <div
                        className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-[10px] transition-colors duration-150 cursor-pointer ${
                          isActive
                            ? "bg-[#0F291E] text-white"
                            : "text-[#66736B] hover:bg-[#E8EFE9]/75 hover:text-[#0F291E]"
                        } ${!isOpen ? "lg:justify-center lg:px-0" : ""}`}
                        title={!isOpen ? item.label : undefined}
                      >
                        {isActive && !isOpen && (
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-[#B89B72] rounded-r-full lg:block hidden" />
                        )}

                        <Icon
                          className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                            isActive
                              ? "text-[#B89B72]"
                              : "text-[#66736B] group-hover:text-[#0F291E]"
                          }`}
                          strokeWidth={1.75}
                        />
                        <span
                          className={`font-medium text-[14px] whitespace-nowrap ${
                            !isOpen ? "lg:hidden" : ""
                          }`}
                        >
                          {item.label}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* General Settings */}
            <div className="pt-4 border-t border-[#E3E7E2]/70">
              <p
                className={`text-[11px] font-medium text-[#66736B] tracking-wide mb-2.5 px-3 ${
                  !isOpen ? "lg:hidden" : ""
                }`}
              >
                General
              </p>
              <nav className="space-y-1">
                {generalItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      className="block w-full"
                    >
                      <div
                        className={`group flex items-center gap-3 px-3 py-2.5 rounded-[10px] transition-colors duration-150 cursor-pointer ${
                          isActive
                            ? "bg-[#0F291E] text-white"
                            : "text-[#66736B] hover:bg-[#E8EFE9]/75 hover:text-[#0F291E]"
                        } ${!isOpen ? "lg:justify-center lg:px-0" : ""}`}
                        title={!isOpen ? item.label : undefined}
                      >
                        <Icon
                          className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                            isActive
                              ? "text-[#B89B72]"
                              : "text-[#66736B] group-hover:text-[#0F291E]"
                          }`}
                          strokeWidth={1.75}
                        />
                        <span
                          className={`font-medium text-[14px] whitespace-nowrap ${
                            !isOpen ? "lg:hidden" : ""
                          }`}
                        >
                          {item.label}
                        </span>
                      </div>
                    </Link>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setIsLogoutModalOpen(true)}
                  title={!isOpen ? "Logout" : undefined}
                  className={`w-full group flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-[#66736B] hover:bg-[#FEF3F2] hover:text-[#B42318] transition-colors duration-150 cursor-pointer mt-2 ${
                    !isOpen ? "lg:justify-center lg:px-0" : ""
                  }`}
                >
                  <LogOut
                    className="w-[18px] h-[18px] shrink-0"
                    strokeWidth={1.75}
                  />
                  <span
                    className={`font-medium text-[14px] whitespace-nowrap ${
                      !isOpen ? "lg:hidden" : ""
                    }`}
                  >
                    Log out
                  </span>
                </button>
              </nav>
            </div>
          </div>
        </div>
      </aside>

      <LogoutConfirmationModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleLogout}
      />
    </>
  );
}
