"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import io, { Socket } from "socket.io-client";
import { createPortal } from "react-dom";
import {
  Mic,
  MicOff,
  Video as VideoIcon,
  VideoOff,
  PhoneOff,
  Loader2,
  AlertCircle,
  Maximize2,
  Minimize2,
  Clock,
} from "lucide-react";
import { BrandLogo } from "@/app/components/shared/BrandLogo";
import { WorkerAvatar } from "@/app/components/shared/WorkerAvatar";
import { formatCallDuration } from "@/lib/format";

export default function VideoCall({
  roomId,
  role,
  workerName,
  clientName,
  workerAvatar,
  clientAvatar,
  onJoin,
  onLeave,
}: {
  roomId: string;
  role: string;
  workerName?: string;
  clientName?: string;
  workerAvatar?: string | null;
  clientAvatar?: string | null;
  onJoin?: (roomId: string) => Promise<unknown>;
  onLeave?: (roomId: string) => Promise<unknown>;
}) {
  const isWorker = role === "WORKER";
  const myName = isWorker ? workerName || "Worker" : clientName || "Client";
  const otherName = isWorker ? clientName || "Client" : workerName || "Worker";
  const otherAvatar = isWorker ? clientAvatar : workerAvatar;
  const myAvatar = isWorker ? workerAvatar : clientAvatar;

  const containerRef = useRef<HTMLDivElement>(null);
  const localVideo = useRef<HTMLVideoElement>(null);
  const remoteVideo = useRef<HTMLVideoElement>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const pendingCandidates = useRef<RTCIceCandidateInit[]>([]);

  const onJoinRef = useRef(onJoin);
  useEffect(() => {
    onJoinRef.current = onJoin;
  }, [onJoin]);

  const [mounted, setMounted] = useState(false);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [connectionState, setConnectionState] = useState<
    "connecting" | "waiting" | "connected" | "duplicate"
  >("connecting");
  const [showLeaveModal, setShowLeaveModal] = useState(false);

  // Elapsed timer runs while connected
  useEffect(() => {
    if (connectionState !== "connected") return;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [connectionState]);

  // Listen for fullscreen changes
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const flushPendingCandidates = async (pc: RTCPeerConnection) => {
    for (const c of pendingCandidates.current) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(c));
      } catch (e) {
        console.warn("ICE flush error:", e);
      }
    }
    pendingCandidates.current = [];
  };

  const playRemoteVideo = useCallback(() => {
    const vid = remoteVideo.current;
    if (!vid) return;
    vid.play().catch((e) => console.warn("Remote video play() failed:", e));
  }, []);

  const createPeerConnection = useCallback(
    (socket: Socket): RTCPeerConnection => {
      const pc = new RTCPeerConnection({
        iceServers: [
          { urls: "stun:stun.l.google.com:19302" },
          { urls: "stun:stun1.l.google.com:19302" },
          { urls: "stun:stun2.l.google.com:19302" },
        ],
      });

      localStreamRef.current?.getTracks().forEach((track) => {
        pc.addTrack(track, localStreamRef.current!);
      });

      pc.ontrack = (event) => {
        const stream = event.streams[0];
        if (remoteVideo.current && stream) {
          remoteVideo.current.srcObject = stream;
          playRemoteVideo();
          setConnectionState("connected");
        }

        event.track.onunmute = () => {
          if (remoteVideo.current) {
            playRemoteVideo();
            setConnectionState("connected");
          }
        };
      };

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit("ice-candidate", { roomId, candidate: event.candidate });
        }
      };

      pc.oniceconnectionstatechange = () => {
        if (
          pc.iceConnectionState === "connected" ||
          pc.iceConnectionState === "completed"
        ) {
          setConnectionState("connected");
          playRemoteVideo();
        } else if (
          pc.iceConnectionState === "disconnected" ||
          pc.iceConnectionState === "failed"
        ) {
          setConnectionState("waiting");
          if (remoteVideo.current) remoteVideo.current.srcObject = null;
        }
      };

      return pc;
    },
    [roomId, playRemoteVideo]
  );

  useEffect(() => {
    setMounted(true);

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
    const socket = io(apiUrl, { transports: ["websocket", "polling"] });
    socketRef.current = socket;

    if (onJoinRef.current) {
      onJoinRef.current(roomId)
        .then((res) => {
          const joinRes = res as { success?: boolean; error?: string } | null;
          if (joinRes && joinRes.success === false) {
            console.error("Failed to join meeting:", joinRes.error);
            window.location.replace(`/${role.toLowerCase()}/meetings/${roomId}`);
          }
        })
        .catch((err: unknown) => {
          console.error("Error calling join API:", err);
          window.location.replace(`/${role.toLowerCase()}/meetings/${roomId}`);
        });
    }

    const start = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        localStreamRef.current = stream;
        if (localVideo.current) localVideo.current.srcObject = stream;

        socket.on("waiting", () => setConnectionState("waiting"));
        socket.on("waiting-for-offer", () => setConnectionState("waiting"));

        socket.on("duplicate-tab", () => {
          setConnectionState("duplicate");
          localStreamRef.current?.getTracks().forEach((track) => track.stop());
          pcRef.current?.close();
          socket.disconnect();
        });

        socket.on("start-call", async () => {
          try {
            pendingCandidates.current = [];
            const pc = createPeerConnection(socket);
            pcRef.current = pc;
            const offer = await pc.createOffer({
              offerToReceiveAudio: true,
              offerToReceiveVideo: true,
            });
            await pc.setLocalDescription(offer);
            socket.emit("offer", { roomId, offer });
          } catch (err) {
            console.error("Error creating offer:", err);
          }
        });

        socket.on("offer", async (offer: RTCSessionDescriptionInit) => {
          try {
            pendingCandidates.current = [];
            const pc = createPeerConnection(socket);
            pcRef.current = pc;
            await pc.setRemoteDescription(new RTCSessionDescription(offer));
            await flushPendingCandidates(pc);
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            socket.emit("answer", { roomId, answer });
          } catch (err) {
            console.error("Error handling offer:", err);
          }
        });

        socket.on("answer", async (answer: RTCSessionDescriptionInit) => {
          try {
            const pc = pcRef.current;
            if (pc && pc.signalingState !== "stable") {
              await pc.setRemoteDescription(new RTCSessionDescription(answer));
              await flushPendingCandidates(pc);
            }
          } catch (err) {
            console.error("Error handling answer:", err);
          }
        });

        socket.on("ice-candidate", async (candidate: RTCIceCandidateInit) => {
          const pc = pcRef.current;
          if (!pc) return;
          if (pc.remoteDescription && pc.remoteDescription.type) {
            try {
              await pc.addIceCandidate(new RTCIceCandidate(candidate));
            } catch (e) {
              console.warn("addIceCandidate error:", e);
            }
          } else {
            pendingCandidates.current.push(candidate);
          }
        });

        socket.on("user-left", () => {
          setConnectionState("waiting");
          if (remoteVideo.current) remoteVideo.current.srcObject = null;
          pcRef.current?.close();
          pcRef.current = null;
          pendingCandidates.current = [];
        });

        socket.on("user-joined-ring", () => {
          setConnectionState("connected");
        });

        socket.emit("join-room", {
          roomId,
          userId: `${role}-${socket.id}`,
          role,
        });
      } catch (err) {
        console.error("Error accessing media devices:", err);
        setMediaError(
          "Camera or microphone permission was denied. Please enable access in your browser settings and reload."
        );
      }
    };

    start();

    return () => {
      localStreamRef.current?.getTracks().forEach((track) => track.stop());
      pcRef.current?.close();
      socket.emit("leave-room", { roomId, userId: role });
      socket.disconnect();
    };
  }, [roomId, role, createPeerConnection]);

  const onBeforeUnload = useCallback((e: BeforeUnloadEvent) => {
    e.preventDefault();
    e.returnValue = "Are you sure you want to leave the meeting room?";
  }, []);

  useEffect(() => {
    window.history.pushState(null, "", window.location.href);

    const handlePopState = () => {
      setShowLeaveModal(true);
      window.history.pushState(null, "", window.location.href);
    };

    window.addEventListener("popstate", handlePopState);
    window.addEventListener("beforeunload", onBeforeUnload);

    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, [onBeforeUnload]);

  const toggleMic = () => {
    const track = localStreamRef.current?.getAudioTracks()[0];
    if (track) {
      track.enabled = !track.enabled;
      setIsMicOn(track.enabled);
    }
  };

  const toggleVideo = () => {
    const track = localStreamRef.current?.getVideoTracks()[0];
    if (track) {
      track.enabled = !track.enabled;
      setIsVideoOn(track.enabled);
    }
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial on restricted browsers
    }
  };

  const executeLeave = async () => {
    window.removeEventListener("beforeunload", onBeforeUnload);

    if (onLeave) {
      try {
        await onLeave(roomId);
      } catch (err) {
        console.error("Error calling leave API:", err);
      }
    }

    if (localVideo.current) localVideo.current.srcObject = null;
    if (remoteVideo.current) remoteVideo.current.srcObject = null;

    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;

    pcRef.current?.close();
    pcRef.current = null;

    socketRef.current?.emit("leave-room", { roomId, userId: role });
    socketRef.current?.disconnect();

    window.location.href = `/${role.toLowerCase()}/meetings/${roomId}`;
  };

  if (!mounted) return null;

  if (connectionState === "duplicate") {
    return createPortal(
      <div className="fixed inset-0 bg-[#101714] z-[9999] flex flex-col items-center justify-center p-4">
        <div className="bg-[#18231E] border border-white/10 rounded-2xl p-8 max-w-md w-full shadow-2xl flex flex-col items-center text-center">
          <div className="w-14 h-14 bg-[#DC3545]/15 border border-[#DC3545]/30 rounded-2xl flex items-center justify-center mb-5">
            <AlertCircle className="w-7 h-7 text-[#DC3545]" strokeWidth={1.75} />
          </div>
          <h3 className="font-heading text-[22px] font-semibold text-white mb-2">
            Session already active
          </h3>
          <p className="text-[14px] text-[#B7C5BD] leading-relaxed mb-7">
            You are already connected to this meeting from another tab or
            device. Close this tab or return to your active session.
          </p>
          <button
            type="button"
            onClick={() =>
              (window.location.href = `/${role.toLowerCase()}/meetings/${roomId}`)
            }
            className="w-full h-11 rounded-[10px] bg-[#24332C] hover:bg-[#2E4138] border border-white/10 text-white text-[14px] font-medium transition-colors cursor-pointer"
          >
            Back to meeting details
          </button>
        </div>
      </div>,
      document.body
    );
  }

  return createPortal(
    <div
      ref={containerRef}
      className="fixed inset-0 bg-[#101714] text-white z-[9999] flex flex-col overflow-hidden"
    >
      {/* Top Navigation Bar */}
      <header className="flex items-center justify-between gap-4 px-4 sm:px-6 h-16 border-b border-white/8 bg-[#101714]/95 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <BrandLogo variant="light" size="sm" showWordmark={false} framed />
          <div className="min-w-0">
            <p className="font-heading text-[14.5px] font-semibold text-white truncate">
              Consultation with {otherName}
            </p>
            <p className="text-[12px] text-[#B7C5BD] truncate">
              Nest &amp; Nail · Room #{roomId.slice(-6).toUpperCase()}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {/* Duration timer */}
          {connectionState === "connected" && (
            <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#18231E] border border-white/10 text-[12.5px] font-medium text-white tabular-nums">
              <Clock className="w-3.5 h-3.5 text-[#B89B72]" strokeWidth={1.75} />
              <span>{formatCallDuration(elapsedSeconds)}</span>
            </div>
          )}

          {/* Connection status pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#18231E] border border-white/10 text-[12.5px] font-medium">
            {connectionState === "connecting" && (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#B7C5BD]" />
                <span className="text-[#B7C5BD] hidden sm:inline">Connecting...</span>
              </>
            )}
            {connectionState === "waiting" && (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#B89B72]" />
                <span className="text-[#B7C5BD] hidden sm:inline">Waiting...</span>
              </>
            )}
            {connectionState === "connected" && (
              <>
                <span className="w-2 h-2 rounded-full bg-[#2D6A4F] ring-2 ring-[#2D6A4F]/40" />
                <span className="text-white hidden sm:inline">Connected</span>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Permission Error Banner */}
      {mediaError && (
        <div className="bg-[#DC3545]/15 border-b border-[#DC3545]/30 px-4 py-2.5 text-center text-[13px] text-white flex items-center justify-center gap-2">
          <AlertCircle className="w-4 h-4 text-[#FF8A95] shrink-0" />
          <span>{mediaError}</span>
        </div>
      )}

      {/* Main Video Stage */}
      <main className="relative flex-1 flex items-center justify-center p-3 sm:p-5 min-h-0">
        {/* Remote Video Tile — kept mounted so srcObject is never lost */}
        <div
          className={`relative w-full h-full max-w-6xl bg-[#18231E] rounded-2xl overflow-hidden border transition-colors ${
            connectionState === "connected"
              ? "border-[#2D6A4F]/40"
              : "border-white/8"
          }`}
        >
          {/* Waiting Screen Overlay */}
          {connectionState !== "connected" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center z-10">
              <div className="relative">
                <WorkerAvatar
                  profileImageUrl={otherAvatar}
                  name={otherName}
                  size="2xl"
                  shape="circle"
                  className="ring-4 ring-white/10"
                />
                <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#18231E] flex items-center justify-center">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#B89B72]" />
                </span>
              </div>
              <div className="space-y-1">
                <h2 className="font-heading text-[20px] font-semibold text-white">
                  Waiting for {otherName}
                </h2>
                <p className="text-[13.5px] text-[#B7C5BD] max-w-sm">
                  {connectionState === "connecting"
                    ? "Setting up your encrypted video room..."
                    : "They will appear here automatically once they join."}
                </p>
              </div>
            </div>
          )}

          {/* Always-mounted remote video element */}
          <video
            ref={remoteVideo}
            autoPlay
            playsInline
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
              connectionState === "connected" ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* Remote Participant Label */}
          {connectionState === "connected" && (
            <div className="absolute bottom-3 left-3 z-20 inline-flex items-center gap-2 bg-[#101714]/75 backdrop-blur-sm border border-white/10 px-3 py-1.5 rounded-full text-[12.5px] font-medium text-white">
              <span>{otherName}</span>
            </div>
          )}

          {/* Local Self-View PiP */}
          <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-20 w-28 h-36 sm:w-48 sm:h-32 rounded-xl overflow-hidden bg-[#24332C] border border-white/20 shadow-2xl">
            <video
              ref={localVideo}
              autoPlay
              muted
              playsInline
              className={`w-full h-full object-cover -scale-x-100 transition-opacity ${
                isVideoOn ? "opacity-100" : "opacity-0"
              }`}
            />

            {!isVideoOn && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#18231E] gap-1.5">
                <WorkerAvatar
                  profileImageUrl={myAvatar}
                  name={myName}
                  size="sm"
                  shape="circle"
                />
                <span className="text-[10.5px] text-[#B7C5BD]">Camera off</span>
              </div>
            )}

            <div className="absolute bottom-1.5 left-1.5 right-1.5 flex items-center justify-between gap-1">
              <span className="bg-[#101714]/75 backdrop-blur-sm px-2 py-0.5 rounded-full text-[10.5px] font-medium text-white truncate">
                {myName} (You)
              </span>
              {!isMicOn && (
                <span
                  aria-label="Microphone muted"
                  className="w-5 h-5 rounded-full bg-[#DC3545] flex items-center justify-center shrink-0"
                >
                  <MicOff className="w-3 h-3 text-white" />
                </span>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Floating Control Bar */}
      <footer className="pb-5 pt-2 px-4 flex items-center justify-center shrink-0">
        <div className="flex items-center gap-3 bg-[#18231E] border border-white/10 px-4 py-2.5 rounded-2xl shadow-[0_12px_40px_-10px_rgba(0,0,0,0.6)]">
          <button
            type="button"
            onClick={toggleMic}
            title={isMicOn ? "Mute microphone" : "Unmute microphone"}
            aria-label={isMicOn ? "Mute microphone" : "Unmute microphone"}
            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              isMicOn
                ? "bg-[#24332C] hover:bg-[#2F4239] text-white"
                : "bg-[#DC3545] hover:bg-[#C02C3B] text-white"
            }`}
          >
            {isMicOn ? (
              <Mic className="w-5 h-5" strokeWidth={1.75} />
            ) : (
              <MicOff className="w-5 h-5" strokeWidth={1.75} />
            )}
          </button>

          <button
            type="button"
            onClick={toggleVideo}
            title={isVideoOn ? "Turn off camera" : "Turn on camera"}
            aria-label={isVideoOn ? "Turn off camera" : "Turn on camera"}
            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              isVideoOn
                ? "bg-[#24332C] hover:bg-[#2F4239] text-white"
                : "bg-[#DC3545] hover:bg-[#C02C3B] text-white"
            }`}
          >
            {isVideoOn ? (
              <VideoIcon className="w-5 h-5" strokeWidth={1.75} />
            ) : (
              <VideoOff className="w-5 h-5" strokeWidth={1.75} />
            )}
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            className="hidden sm:flex w-12 h-12 rounded-xl bg-[#24332C] hover:bg-[#2F4239] text-white items-center justify-center transition-colors cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="w-5 h-5" strokeWidth={1.75} />
            ) : (
              <Maximize2 className="w-5 h-5" strokeWidth={1.75} />
            )}
          </button>

          <div className="w-px h-7 bg-white/10 mx-1" aria-hidden="true" />

          <button
            type="button"
            onClick={() => setShowLeaveModal(true)}
            title="Leave call"
            aria-label="Leave call"
            className="h-12 px-5 rounded-xl bg-[#DC3545] hover:bg-[#C02C3B] text-white font-medium text-[14px] inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <PhoneOff className="w-4 h-4" strokeWidth={2} />
            <span className="hidden sm:inline">Leave</span>
          </button>
        </div>
      </footer>

      {/* Leave Confirmation Modal */}
      {showLeaveModal && (
        <div
          className="fixed inset-0 bg-black/65 backdrop-blur-sm z-[10000] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#18231E] border border-white/10 rounded-2xl p-7 max-w-md w-full shadow-2xl text-center">
            <div className="w-12 h-12 rounded-xl bg-[#DC3545]/15 border border-[#DC3545]/30 flex items-center justify-center mx-auto mb-4">
              <PhoneOff className="w-5 h-5 text-[#DC3545]" strokeWidth={1.75} />
            </div>
            <h3 className="font-heading text-[20px] font-semibold text-white mb-2">
              Leave this video call?
            </h3>
            <p className="text-[14px] text-[#B7C5BD] leading-relaxed mb-6">
              Your camera and microphone will turn off. You can rejoin from the
              meeting details page while the slot is active.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowLeaveModal(false)}
                className="flex-1 h-11 rounded-[10px] bg-[#24332C] hover:bg-[#2F4239] border border-white/10 text-white text-[14px] font-medium transition-colors cursor-pointer"
              >
                Stay in call
              </button>
              <button
                type="button"
                onClick={executeLeave}
                className="flex-1 h-11 rounded-[10px] bg-[#DC3545] hover:bg-[#C02C3B] text-white text-[14px] font-medium transition-colors cursor-pointer"
              >
                Leave call
              </button>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}
