import React from "react";
import { AuthHero, AuthHeroProps } from "./AuthHero";
import { cn } from "@/lib/utils";

export interface AuthLayoutProps extends AuthHeroProps {
  children: React.ReactNode;
  contentClassName?: string;
}

export function AuthLayout({
  headline,
  subtitle,
  imageSrc,
  imageAlt,
  showPillars = true,
  children,
  contentClassName,
}: AuthLayoutProps) {
  return (
    <main className="min-h-[100dvh] w-full flex flex-col lg:flex-row bg-[#F8F7F4] text-[#18221D]">
      <AuthHero
        headline={headline}
        subtitle={subtitle}
        imageSrc={imageSrc}
        imageAlt={imageAlt}
        showPillars={showPillars}
      />

      {/* Right Section (~48% width) — Warm ivory with ultra-subtle paper grain */}
      <section className="relative flex-1 lg:w-[48%] min-h-0 flex flex-col bg-[#F8F7F4] texture-paper">
        {/* Ultra-subtle architectural hairline accents at top/corner (2–3% opacity) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 texture-architectural opacity-60 [mask-image:radial-gradient(ellipse_at_top_right,black_0%,transparent_70%)]"
        />

        <div className="relative z-10 flex-1 flex items-center justify-center px-5 py-8 sm:px-10 sm:py-12 lg:px-12 xl:px-16">
          <div className={cn("w-full max-w-[440px]", contentClassName)}>
            {children}
          </div>
        </div>
      </section>
    </main>
  );
}

export default AuthLayout;
