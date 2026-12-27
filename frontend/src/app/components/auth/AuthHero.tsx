import React from "react";
import Image from "next/image";
import Link from "next/link";
import { BrandLogo } from "@/app/components/shared/BrandLogo";
import { ShieldCheck, Clock, Sparkles } from "lucide-react";

export interface AuthHeroProps {
  headline: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  /** Optional subtle visual pillars shown at bottom of desktop hero */
  showPillars?: boolean;
}

const pillars = [
  { icon: ShieldCheck, label: "Verified professionals" },
  { icon: Clock, label: "Flexible scheduling" },
  { icon: Sparkles, label: "Quality assured" },
];

export function AuthHero({
  headline,
  subtitle,
  imageSrc,
  imageAlt,
  showPillars = true,
}: AuthHeroProps) {
  return (
    <>
      {/* Desktop Left Section (~52% width) */}
      <aside className="hidden lg:flex lg:w-[52%] relative overflow-hidden bg-[#0F291E] flex-col justify-between p-10 xl:p-14 min-h-[100dvh] lg:sticky lg:top-0 lg:h-[100dvh]">
        {/* Editorial Photography */}
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          priority
          sizes="52vw"
          className="object-cover object-center"
        />

        {/* Refined Forest Green Gradient Overlay preserving photo warmth & detail */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(15, 41, 30, 0.56) 0%, rgba(15, 41, 30, 0.16) 40%, rgba(15, 41, 30, 0.72) 78%, rgba(15, 41, 30, 0.90) 100%)",
          }}
        />

        {/* Extremely subtle editorial film grain */}
        <div
          aria-hidden="true"
          className="absolute inset-0 texture-photo-grain pointer-events-none"
        />

        {/* Top Left Brand Logo */}
        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex items-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 transition-opacity hover:opacity-90"
            aria-label="Nest & Nail Home"
          >
            <BrandLogo variant="light" size="md" framed />
          </Link>
        </div>

        {/* Bottom Left Headline & Supporting Copy */}
        <div className="relative z-10 max-w-xl">
          {/* Thin champagne editorial hairline */}
          <div className="w-10 h-px bg-[#B89B72]/80 mb-6" aria-hidden="true" />

          <h1 className="font-heading text-[44px] xl:text-[54px] font-medium text-white leading-[1.08] tracking-[-0.03em] text-balance">
            {headline}
          </h1>

          <p className="mt-5 text-[16px] xl:text-[17px] leading-[1.6] text-white/82 max-w-[44ch] font-normal">
            {subtitle}
          </p>

          {showPillars && (
            <div className="mt-10 pt-6 border-t border-white/15 flex flex-wrap items-center gap-x-7 gap-y-3">
              {pillars.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="inline-flex items-center gap-2 text-[13px] font-medium text-white/80"
                >
                  <Icon
                    className="h-4 w-4 text-[#B89B72] shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Compact Photographic Banner */}
      <header className="lg:hidden relative w-full h-40 sm:h-48 overflow-hidden bg-[#0F291E] shrink-0">
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(15, 41, 30, 0.62) 0%, rgba(15, 41, 30, 0.35) 55%, rgba(15, 41, 30, 0.82) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 texture-photo-grain pointer-events-none"
        />
        <div className="relative z-10 h-full flex flex-col justify-between p-5 sm:p-6">
          <Link
            href="/"
            className="inline-flex items-center w-fit rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            aria-label="Nest & Nail Home"
          >
            <BrandLogo variant="light" size="sm" framed />
          </Link>
          <div>
            <p className="font-heading text-[22px] sm:text-[26px] font-medium text-white leading-tight tracking-[-0.025em]">
              {headline}
            </p>
          </div>
        </div>
      </header>
    </>
  );
}

export default AuthHero;
