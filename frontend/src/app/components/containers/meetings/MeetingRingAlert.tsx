"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import io, { Socket } from "socket.io-client";
import { useUserStore } from "@/store/userStore";
import { Video, PhoneOff } from "lucide-react";
import { BrandLogo } from "@/app/components/shared/BrandLogo";

interface MeetingRingAlertProps {
  serviceId: string;
  role: "CLIENT" | "WORKER";
  callerName: string;
}

export default function MeetingRingAlert({
  serviceId,
  role,
  callerName,
}: MeetingRingAlertProps) {
  const { user } = useUserStore();
  const router = useRouter();

  const [isRinging, setIsRinging] = useState(false);
  const [mounted, setMounted] = useState(false);

  const socketRef = useRef<Socket | null>(null);
  const ringIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const dismissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const playBell = useCallback(async () => {
    try {
      if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
        audioCtxRef.current = new (window.AudioContext ||
          (window as Window & { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;

      if (ctx.state === "suspended") {
        await ctx.resume();
      }

      const now = ctx.currentTime;
      const notes = [
        { freq: 880, start: 0, dur: 0.2 },
        { freq: 1100, start: 0.25, dur: 0.2 },
        { freq: 880, start: 0.5, dur: 0.2 },
        { freq: 1320, start: 0.75, dur: 0.3 },
      ];

      notes.forEach(({ freq, start, dur }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + start);
        gain.gain.setValueAtTime(0.6, now + start);
        gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.05);
      });
    } catch (e) {
      console.warn("[MeetingRingAlert] Audio error:", e);
    }
  }, []);

  const stopRinging = useCallback(() => {
    setIsRinging(false);
    if (ringIntervalRef.current) {
      clearInterval(ringIntervalRef.current);
      ringIntervalRef.current = null;
    }
    if (dismissTimerRef.current) {
      clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = null;
    }
  }, []);

  const startRinging = useCallback(() => {
    setIsRinging(true);

    playBell();
    if (ringIntervalRef.current) clearInterval(ringIntervalRef.current);
    ringIntervalRef.current = setInterval(() => {
      playBell();
    }, 1800);

    if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
    dismissTimerRef.current = setTimeout(() => {
      stopRinging();
    }, 30000);
  }, [playBell, stopRinging]);

  useEffect(() => {
    if (!user?.id) return;

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
    const socket = io(apiUrl, {
      transports: ["websocket", "polling"],
      query: { component: "ring-alert" },
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("register", user.id);
    });

    socket.on(
      "notification",
      (notification: { type: string; data?: { serviceId?: string } }) => {
        if (
          notification.type === "MEETING_JOINED" &&
          notification.data?.serviceId === serviceId
        ) {
          startRinging();
        }
      }
    );

    return () => {
      socket.disconnect();
      socketRef.current = null;
      stopRinging();
    };
  }, [user?.id, serviceId, startRinging, stopRinging]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const handleAccept = () => {
    stopRinging();
    const path =
      role === "CLIENT"
        ? `/client/video-call/${serviceId}`
        : `/worker/video-call/${serviceId}`;
    router.push(path);
  };

  if (!mounted || !isRinging) return null;

  return createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#0A130F]/80 backdrop-blur-md" />

      <div className="relative z-10 flex flex-col items-center gap-6 bg-[#18231E] border border-white/12 rounded-2xl px-8 py-9 shadow-2xl max-w-sm w-full text-center">
        <BrandLogo variant="light" size="xs" />

        <div className="relative">
          <div className="w-20 h-20 rounded-full bg-[#2D6A4F] border-2 border-[#B89B72]/50 flex items-center justify-center shadow-lg">
            <Video className="w-9 h-9 text-white" strokeWidth={1.75} />
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-[#B89B72] rounded-full border-4 border-[#18231E] animate-pulse" />
        </div>

        <div className="space-y-1">
          <p className="text-[12px] font-medium text-[#B89B72] tracking-wide">
            Incoming video consultation
          </p>
          <h2 className="font-heading text-[22px] font-semibold text-white leading-tight">
            {callerName}
          </h2>
          <p className="text-[#B7C5BD] text-[13.5px]">
            has joined the room and is waiting for you.
          </p>
        </div>

        <div className="flex items-center gap-8 pt-2">
          <button
            type="button"
            onClick={stopRinging}
            className="flex flex-col items-center gap-2 group cursor-pointer"
            aria-label="Dismiss call alert"
          >
            <div className="w-14 h-14 rounded-full bg-[#DC3545] hover:bg-[#C02C3B] flex items-center justify-center transition-colors">
              <PhoneOff className="w-6 h-6 text-white" strokeWidth={1.75} />
            </div>
            <span className="text-[12px] font-medium text-[#B7C5BD] group-hover:text-white">
              Dismiss
            </span>
          </button>

          <button
            type="button"
            onClick={handleAccept}
            className="flex flex-col items-center gap-2 group cursor-pointer"
            aria-label="Join consultation"
          >
            <div className="w-14 h-14 rounded-full bg-[#2D6A4F] hover:bg-[#3A8162] flex items-center justify-center ring-4 ring-[#2D6A4F]/30 transition-colors">
              <Video className="w-6 h-6 text-white" strokeWidth={1.75} />
            </div>
            <span className="text-[12px] font-medium text-white">Join now</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
