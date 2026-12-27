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
    <aside className="w-full h-44 sm:h-52 shrink-0 lg:w-[52%] lg:h-[100dvh] lg:sticky lg:top-0">
      {/* Inner relative wrapper so <Image fill /> never sits directly inside a sticky element */}
      <div className="relative w-full h-full overflow-hidden bg-[#0F291E] flex flex-col justify-between p-5 sm:p-6 lg:p-10 xl:p-14">
        {/* Single responsive Editorial Photography */}
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          priority
          sizes="(min-width: 1024px) 52vw, 100vw"
          className="object-cover object-center"
        />

        {/* Refined Forest Green Gradient Overlay preserving photo warmth & detail */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(15, 41, 30, 0.58) 0%, rgba(15, 41, 30, 0.22) 44%, rgba(15, 41, 30, 0.74) 80%, rgba(15, 41, 30, 0.90) 100%)",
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
            <BrandLogo variant="light" size="md" framed className="hidden lg:inline-flex" />
            <BrandLogo variant="light" size="sm" framed className="lg:hidden" />
          </Link>
        </div>

        {/* Bottom Left Headline & Supporting Copy */}
        <div className="relative z-10 max-w-xl">
          {/* Thin champagne editorial hairline (desktop) */}
          <div className="hidden lg:block w-10 h-px bg-[#B89B72]/80 mb-6" aria-hidden="true" />

          <h1 className="font-heading text-[24px] sm:text-[28px] lg:text-[44px] xl:text-[54px] font-medium text-white leading-[1.12] lg:leading-[1.08] tracking-[-0.025em] lg:tracking-[-0.03em] text-balance">
            {headline}
          </h1>

          <p className="hidden lg:block mt-5 text-[16px] xl:text-[17px] leading-[1.6] text-white/82 max-w-[44ch] font-normal">
            {subtitle}
          </p>

          {showPillars && (
            <div className="hidden lg:flex mt-10 pt-6 border-t border-white/15 flex-wrap items-center gap-x-7 gap-y-3">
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
      </div>
    </aside>
  );
}

export default AuthHero;
