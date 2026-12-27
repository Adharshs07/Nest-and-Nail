"use client";

import { Toaster } from "react-hot-toast";

export function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3800,
        style: {
          background: "#FFFFFF",
          color: "#18221D",
          border: "1px solid #E3E7E2",
          borderRadius: "12px",
          fontSize: "14px",
          fontWeight: 500,
          boxShadow: "0 12px 30px -12px rgba(15, 41, 30, 0.16)",
          padding: "12px 16px",
        },
        success: {
          iconTheme: {
            primary: "#1B4332",
            secondary: "#FFFFFF",
          },
        },
        error: {
          iconTheme: {
            primary: "#B42318",
            secondary: "#FFFFFF",
          },
        },
      }}
    />
  );
}
