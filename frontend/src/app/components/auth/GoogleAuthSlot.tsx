"use client";

import React, { useEffect, useRef, useState } from "react";
import { GoogleLogin, CredentialResponse } from "@react-oauth/google";

interface GoogleAuthSlotProps {
  onSuccess: (credentialResponse: CredentialResponse) => void;
  onError?: () => void;
  text?: "signin_with" | "signup_with" | "continue_with" | "signin";
}

export function GoogleAuthSlot({
  onSuccess,
  onError,
  text = "continue_with",
}: GoogleAuthSlotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [buttonWidth, setButtonWidth] = useState<number>(360);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const measured = Math.floor(el.getBoundingClientRect().width);
      // Google button supports widths between 200 and 400 px
      const clamped = Math.max(200, Math.min(400, measured));
      setButtonWidth(clamped);
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full flex justify-center items-center min-h-[44px]"
    >
      <GoogleLogin
        onSuccess={onSuccess}
        onError={onError}
        theme="outline"
        size="large"
        shape="rectangular"
        text={text}
        width={String(buttonWidth)}
        locale="en"
      />
    </div>
  );
}

export default GoogleAuthSlot;
