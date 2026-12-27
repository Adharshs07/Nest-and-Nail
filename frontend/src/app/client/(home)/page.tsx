"use client";

import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Search,
  Hammer,
  Wrench,
  Zap,
  Droplets,
  PaintBucket,
  Truck,
  ArrowRight,
  ShieldCheck,
  Clock,
  UserCheck,
} from "lucide-react";

interface ServiceCardProps {
  icon: React.ElementType;
  title: string;
  count: string;
  onClick?: () => void;
}

const HeroSection = () => {
  const router = useRouter();

  return (
    <section className="relative bg-[#0F291E] overflow-hidden">
      <Image
        src="/images/hero-interior.jpg"
        alt="Modern warm interior with plaster walls and oak details"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center opacity-40"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(15,41,30,0.75) 0%, rgba(15,41,30,0.88) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 texture-architectural-dark opacity-50 pointer-events-none"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 relative z-10">
        <div className="text-center max-w-3xl mx-auto">
          <div className="w-10 h-px bg-[#B89B72] mx-auto mb-6" aria-hidden="true" />

          <h1 className="font-heading text-[40px] sm:text-[52px] lg:text-[60px] font-medium text-white mb-6 leading-[1.08] tracking-[-0.03em]">
            Home services, done with care.
          </h1>

          <p className="text-[16px] sm:text-[18px] text-white/78 mb-10 max-w-xl mx-auto leading-[1.6]">
            From quick repairs to full room upgrades, connect with vetted local
            professionals who treat your home like their own.
          </p>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => router.push("/client/workers")}
              className="bg-white hover:bg-[#F8F7F4] text-[#0F291E] font-medium text-[15px] h-[52px] px-7 rounded-[11px] shadow-[0_8px_24px_-10px_rgba(0,0,0,0.3)] transition-all duration-200 flex items-center justify-center gap-2.5 group cursor-pointer"
            >
              <Search size={18} strokeWidth={1.75} />
              <span>Find a professional</span>
              <ArrowRight
                size={18}
                strokeWidth={1.75}
                className="group-hover:translate-x-0.5 transition-transform duration-200"
              />
            </button>
          </div>

          <div className="mt-14 pt-8 border-t border-white/15 flex flex-wrap justify-center gap-x-10 gap-y-4">
            {[
              { icon: ShieldCheck, label: "Verified professionals" },
              { icon: Clock, label: "Flexible scheduling" },
              { icon: UserCheck, label: "Trusted by homeowners" },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-2 text-white/80 text-[13.5px] font-medium"
              >
                <Icon
                  className="text-[#B89B72]"
                  size={17}
                  strokeWidth={1.75}
                />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const ServiceCard = ({ icon: Icon, title, count, onClick }: ServiceCardProps) => (
  <button
    type="button"
    onClick={onClick}
    className="bg-white border border-[#E3E7E2] p-6 rounded-2xl hover:border-[#0F291E]/30 hover:shadow-[0_12px_28px_-16px_rgba(15,41,30,0.16)] transition-all duration-200 group cursor-pointer h-full flex flex-col items-center text-center"
  >
    <div className="w-12 h-12 bg-[#E8EFE9] rounded-xl flex items-center justify-center mb-4 group-hover:bg-[#0F291E] transition-colors duration-200">
      <Icon
        size={22}
        strokeWidth={1.75}
        className="text-[#0F291E] group-hover:text-white transition-colors duration-200"
      />
    </div>
    <h3 className="font-heading text-[16px] font-semibold text-[#0F291E] mb-1">
      {title}
    </h3>
    <p className="text-[12.5px] text-[#66736B] font-medium">
      {count} professionals
    </p>
  </button>
);

const PopularServices = () => {
  const router = useRouter();

  return (
    <section className="py-20 bg-[#F8F7F4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-[#B89B72] font-medium text-[13px] mb-2">
            Browse by trade
          </p>
          <h2 className="font-heading text-[32px] md:text-[40px] font-semibold text-[#0F291E] tracking-[-0.025em] mb-3">
            Popular services
          </h2>
          <p className="text-[#66736B] max-w-xl mx-auto text-[15px] leading-relaxed">
            From quick fixes to planned upgrades, find the right specialist for
            every room in your home.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
          <ServiceCard
            icon={Droplets}
            title="Plumbing"
            count="450+"
            onClick={() => router.push("/client/workers?category=PLUMBING")}
          />
          <ServiceCard
            icon={Zap}
            title="Electrical"
            count="320+"
            onClick={() => router.push("/client/workers?category=ELECTRICAL")}
          />
          <ServiceCard
            icon={PaintBucket}
            title="Painting"
            count="210+"
            onClick={() => router.push("/client/workers?category=PAINTING")}
          />
          <ServiceCard
            icon={Hammer}
            title="Carpentry"
            count="180+"
            onClick={() => router.push("/client/workers?category=CARPENTRY")}
          />
          <ServiceCard
            icon={Truck}
            title="Moving"
            count="150+"
            onClick={() => router.push("/client/workers?category=MOVING")}
          />
          <ServiceCard
            icon={Wrench}
            title="Repair"
            count="500+"
            onClick={() => router.push("/client/workers?category=REPAIR")}
          />
        </div>

        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => router.push("/client/workers")}
            className="text-[#0F291E] font-medium border-b border-[#B89B72] hover:text-[#2D6A4F] pb-1 transition-colors text-[14.5px] inline-flex items-center gap-2 cursor-pointer"
          >
            View all categories <ArrowRight size={16} strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </section>
  );
};

const HowItWorks = () => (
  <section className="py-20 bg-white border-y border-[#E3E7E2]">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid lg:grid-cols-2 gap-14 lg:gap-20 items-center">
        <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#E3E7E2] bg-[#E8EFE9]">
          <Image
            src="/images/service-fixture.jpg"
            alt="Technician installing a brushed brass fixture"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-center"
          />
        </div>

        <div>
          <p className="text-[#B89B72] font-medium text-[13px] mb-2">
            How it works
          </p>
          <h2 className="font-heading text-[32px] md:text-[40px] font-semibold text-[#0F291E] tracking-[-0.025em] mb-8 leading-[1.15]">
            Hiring made simple and transparent.
          </h2>

          <div className="space-y-7">
            {[
              {
                title: "Describe what you need",
                desc: "Share job details, preferred timing, and your service address in minutes.",
                step: "01",
              },
              {
                title: "Compare vetted specialists",
                desc: "Browse verified profiles, ratings, availability, and upfront rates.",
                step: "02",
              },
              {
                title: "Book with confidence",
                desc: "Schedule your visit and manage updates and payments seamlessly in one place.",
                step: "03",
              },
            ].map((item) => (
              <div key={item.step} className="flex gap-5 items-start">
                <div className="shrink-0 w-11 h-11 bg-[#E8EFE9] border border-[#E3E7E2] text-[#0F291E] rounded-xl flex items-center justify-center font-heading font-semibold text-[15px]">
                  {item.step}
                </div>
                <div>
                  <h4 className="font-heading text-[18px] font-semibold text-[#0F291E] mb-1">
                    {item.title}
                  </h4>
                  <p className="text-[14.5px] text-[#66736B] leading-relaxed max-w-md">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </section>
);

const CTASection = () => {
  const router = useRouter();

  return (
    <section className="py-20 bg-[#F8F7F4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0F291E] rounded-2xl px-6 py-14 sm:px-14 text-center relative overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 texture-architectural-dark opacity-50 pointer-events-none"
          />
          <div className="relative z-10 max-w-xl mx-auto">
            <h2 className="font-heading text-[30px] sm:text-[40px] font-medium text-white tracking-[-0.025em] mb-4">
              Ready to get started?
            </h2>
            <p className="text-[15.5px] text-white/75 mb-8 leading-relaxed">
              Find a trusted local professional for your next repair,
              installation, or home improvement project.
            </p>
            <button
              type="button"
              onClick={() => router.push("/client/workers")}
              className="bg-white hover:bg-[#F8F7F4] text-[#0F291E] text-[15px] font-medium h-[50px] px-7 rounded-[11px] transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <Search size={18} strokeWidth={1.75} />
              <span>Find a pro</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

const HomePage = () => {
  return (
    <div className="min-h-screen font-sans bg-[#F8F7F4] text-[#18221D]">
      <HeroSection />
      <PopularServices />
      <HowItWorks />
      <CTASection />
    </div>
  );
};

export default HomePage;
