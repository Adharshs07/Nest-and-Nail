import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ShieldCheck,
  Clock,
  Sparkles,
  Wrench,
  Zap,
  Droplets,
  Hammer,
  PaintBucket,
} from "lucide-react";
import { BrandLogo } from "@/app/components/shared/BrandLogo";
import Footer from "@/app/components/containers/layout/ClientFooter";

const highlights = [
  {
    image: "/images/auth-signup.jpg",
    alt: "Skilled carpenter hand-planing natural white oak cabinetry",
    category: "Carpentry & Joinery",
    title: "Built to fit your space",
    description:
      "Custom shelving, cabinet adjustments, doors, and fine wood repairs handled by experienced makers.",
  },
  {
    image: "/images/service-fixture.jpg",
    alt: "Technician carefully installing a brushed brass wall sconce",
    category: "Electrical & Fixtures",
    title: "Clean, reliable installations",
    description:
      "Lighting, outlets, smart switches, and safety inspections completed with care and clear pricing.",
  },
  {
    image: "/images/auth-bg.png",
    alt: "Sunlit modern living space with warm wood and linen finishes",
    category: "Ongoing Home Care",
    title: "Every room, thoughtfully maintained",
    description:
      "From seasonal upkeep and painting to plumbing and deep repairs — managed from one calm place.",
  },
];

const services = [
  { icon: Droplets, label: "Plumbing" },
  { icon: Zap, label: "Electrical" },
  { icon: Hammer, label: "Carpentry" },
  { icon: PaintBucket, label: "Painting" },
  { icon: Wrench, label: "General Repairs" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#18221D] font-sans">
      {/* --- NAVIGATION --- */}
      <header className="sticky top-0 z-50 bg-[#F8F7F4]/92 backdrop-blur-md border-b border-[#E3E7E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[72px]">
            <Link
              href="/"
              className="inline-flex items-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F]/30"
              aria-label="Nest & Nail Home"
            >
              <BrandLogo variant="dark" size="md" framed />
            </Link>

            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="px-4 py-2 text-[14px] font-medium text-[#18221D] hover:text-[#0F291E] rounded-[10px] hover:bg-[#E8EFE9]/70 transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center gap-1.5 px-4 sm:px-5 h-10 text-[14px] font-medium text-white bg-[#0F291E] hover:bg-[#1B4332] rounded-[10px] transition-colors"
              >
                <span>Get started</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* --- HERO SECTION --- */}
        <section className="relative overflow-hidden bg-[#0F291E]">
          <Image
            src="/images/hero-interior.jpg"
            alt="Minimalist sunlit entryway with oak console, plaster walls, and brass wall sconce"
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
                "linear-gradient(100deg, rgba(15,41,30,0.92) 0%, rgba(15,41,30,0.74) 48%, rgba(15,41,30,0.34) 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 texture-photo-grain pointer-events-none"
          />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 lg:py-36">
            <div className="max-w-2xl">
              <div className="w-10 h-px bg-[#B89B72] mb-6" aria-hidden="true" />

              <h1 className="font-heading text-[42px] sm:text-[54px] lg:text-[62px] font-medium text-white leading-[1.06] tracking-[-0.03em] text-balance">
                Thoughtful care for every corner of your home.
              </h1>

              <p className="mt-6 text-[16px] sm:text-[18px] text-white/82 leading-[1.6] max-w-[50ch]">
                Nest &amp; Nail connects homeowners with vetted, skilled
                professionals for maintenance, repairs, and improvements — all
                managed in one calm, reliable place.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center gap-2 h-[52px] px-7 rounded-[11px] bg-white text-[#0F291E] font-medium text-[15px] hover:bg-[#F8F7F4] transition-colors"
                >
                  <span>Book a service</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center h-[52px] px-6 rounded-[11px] border border-white/30 bg-white/8 backdrop-blur-sm text-white font-medium text-[15px] hover:bg-white/15 transition-colors"
                >
                  Sign in to account
                </Link>
              </div>

              <div className="mt-12 pt-7 border-t border-white/15 flex flex-wrap gap-x-8 gap-y-3 text-[13.5px] text-white/80">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck
                    className="h-4 w-4 text-[#B89B72]"
                    strokeWidth={1.75}
                  />
                  Verified professionals
                </span>
                <span className="inline-flex items-center gap-2">
                  <Clock
                    className="h-4 w-4 text-[#B89B72]"
                    strokeWidth={1.75}
                  />
                  Clear scheduling
                </span>
                <span className="inline-flex items-center gap-2">
                  <Sparkles
                    className="h-4 w-4 text-[#B89B72]"
                    strokeWidth={1.75}
                  />
                  Quality assured
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* --- SERVICES STRIP --- */}
        <section className="border-b border-[#E3E7E2] bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-wrap items-center justify-between gap-6">
              <span className="text-[13px] font-medium text-[#66736B]">
                Core services
              </span>
              <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
                {services.map(({ icon: Icon, label }) => (
                  <Link
                    key={label}
                    href="/login"
                    className="inline-flex items-center gap-2 text-[14px] font-medium text-[#18221D] hover:text-[#2D6A4F] transition-colors"
                  >
                    <Icon
                      className="h-4 w-4 text-[#2D6A4F]"
                      strokeWidth={1.75}
                    />
                    <span>{label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* --- EDITORIAL SHOWCASE --- */}
        <section className="py-20 sm:py-24 bg-[#F8F7F4] texture-paper">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-xl">
                <p className="text-[13px] font-medium text-[#B89B72] mb-2">
                  Craftsmanship you can trust
                </p>
                <h2 className="font-heading text-[32px] sm:text-[40px] font-semibold tracking-[-0.025em] leading-[1.15] text-[#0F291E]">
                  Skilled trades, presented with clarity.
                </h2>
              </div>
              <Link
                href="/signup"
                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#0F291E] hover:text-[#2D6A4F] border-b border-[#B89B72] pb-1 w-fit transition-colors"
              >
                Explore all services
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {highlights.map((item) => (
                <article
                  key={item.title}
                  className="group flex flex-col bg-white border border-[#E3E7E2] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(15,41,30,0.03)] hover:shadow-[0_12px_30px_-18px_rgba(15,41,30,0.18)] transition-shadow duration-250"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#E8EFE9]">
                    <Image
                      src={item.image}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <span className="text-[12.5px] font-medium text-[#2D6A4F] mb-2">
                      {item.category}
                    </span>
                    <h3 className="font-heading text-[20px] font-semibold text-[#0F291E] tracking-[-0.015em] mb-2">
                      {item.title}
                    </h3>
                    <p className="text-[14.5px] text-[#66736B] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* --- FOR PROFESSIONALS CTA --- */}
        <section className="py-20 bg-white border-t border-[#E3E7E2]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl bg-[#E8EFE9]/75 border border-[#E3E7E2] px-6 py-12 sm:px-12 sm:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-xl">
                <p className="text-[13px] font-medium text-[#2D6A4F] mb-2">
                  For homeowners &amp; tradespeople
                </p>
                <h2 className="font-heading text-[28px] sm:text-[36px] font-semibold tracking-[-0.025em] leading-[1.18] text-[#0F291E]">
                  Ready to simplify home maintenance?
                </h2>
                <p className="mt-3 text-[15px] text-[#66736B] leading-relaxed">
                  Create a free account to book vetted local professionals — or
                  join as a verified service provider to grow your craft.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center gap-2 h-[50px] px-6 rounded-[11px] bg-[#0F291E] hover:bg-[#1B4332] text-white font-medium text-[15px] transition-colors"
                >
                  Create free account
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center h-[50px] px-6 rounded-[11px] bg-white border border-[#E3E7E2] hover:bg-[#F8F7F4] text-[#18221D] font-medium text-[15px] transition-colors"
                >
                  Sign in
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
