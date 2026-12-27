import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeftRight } from "lucide-react";

interface SwitchRoleConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  targetRole: "client" | "worker";
}

const SwitchRoleConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  targetRole,
}: SwitchRoleConfirmationModalProps) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (isOpen) {
      document.body.style.overflow = "hidden";
    }
    return () => {
      setMounted(false);
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!mounted || !isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-[#0F291E]/45 backdrop-blur-[3px] transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      <div className="relative bg-[#F8F7F4] border border-[#E3E7E2] rounded-2xl shadow-[0_24px_60px_-20px_rgba(15,41,30,0.3)] w-full max-w-md overflow-hidden animate-in zoom-in-95 fade-in duration-200">
        <div className="p-7 text-center">
          <div className="w-12 h-12 rounded-xl mx-auto flex items-center justify-center mb-4 bg-[#E8EFE9] border border-[#2D6A4F]/20 text-[#0F291E]">
            <ArrowLeftRight size={22} strokeWidth={1.75} />
          </div>

          <h3 className="font-heading text-[21px] font-semibold tracking-[-0.02em] text-[#0F291E] mb-2">
            Switch workspace?
          </h3>

          <p className="text-[#66736B] text-[14px] leading-relaxed mb-6">
            Switch to{" "}
            <span className="font-semibold text-[#18221D] capitalize">
              {targetRole}
            </span>{" "}
            mode? The page will refresh to update your navigation and dashboard.
          </p>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-11 px-4 bg-white border border-[#E3E7E2] hover:bg-[#E8EFE9]/50 text-[#18221D] text-[14px] font-medium rounded-[10px] transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="flex-1 h-11 px-4 text-[14px] font-medium rounded-[10px] text-white bg-[#0F291E] hover:bg-[#1B4332] transition-colors"
            >
              Confirm
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default SwitchRoleConfirmationModal;
