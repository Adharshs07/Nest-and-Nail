import React from "react";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Instagram,
  Twitter,
  Linkedin,
} from "lucide-react";
import { BrandLogo } from "@/app/components/shared/BrandLogo";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="relative bg-[#0F291E] text-white/75 font-sans overflow-hidden border-t border-[#1B4332]">
      {/* Subtle architectural hairline texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 texture-architectural-dark opacity-60"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8">
          {/* Column 1: Brand Info */}
          <div className="lg:col-span-4 space-y-6">
            <Link href="/" className="inline-flex w-fit">
              <BrandLogo variant="light" size="md" framed />
            </Link>

            <p className="text-[14px] text-white/65 leading-relaxed max-w-sm">
              Connecting homeowners with skilled, vetted professionals for
              dependable maintenance, repairs, and home improvements.
            </p>

            <div className="space-y-3 pt-1 text-[14px]">
              <div className="flex items-start gap-3">
                <MapPin
                  className="w-4 h-4 text-[#B89B72] mt-1 shrink-0"
                  strokeWidth={1.75}
                />
                <span className="text-white/70">
                  123 Innovation Drive,
                  <br />
                  San Francisco, CA 94103
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Phone
                  className="w-4 h-4 text-[#B89B72] shrink-0"
                  strokeWidth={1.75}
                />
                <span className="text-white/70">+1 (888) 555-0123</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail
                  className="w-4 h-4 text-[#B89B72] shrink-0"
                  strokeWidth={1.75}
                />
                <a
                  href="mailto:help@nestandnail.com"
                  className="text-white/70 hover:text-white transition-colors"
                >
                  help@nestandnail.com
                </a>
              </div>
            </div>
          </div>

          {/* Column 2: Services */}
          <div className="lg:col-span-3 lg:pl-4">
            <h3 className="font-heading text-[15px] font-semibold text-white mb-5">
              Services
            </h3>
            <ul className="space-y-0">
              {[
                "Home Cleaning",
                "Plumbing & Water",
                "Electrical Repairs",
                "Carpentry & Joinery",
                "Painting & Finishing",
              ].map((item) => (
                <li
                  key={item}
                  className="border-b border-white/10 last:border-0"
                >
                  <Link
                    href="/client/workers"
                    className="block py-2.5 text-[14px] text-white/65 hover:text-white transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Company */}
          <div className="lg:col-span-2">
            <h3 className="font-heading text-[15px] font-semibold text-white mb-5">
              Company
            </h3>
            <ul className="space-y-3">
              {[
                "Our Story",
                "Careers",
                "Partner Program",
                "Reviews",
                "Trust & Safety",
              ].map((item) => (
                <li key={item}>
                  <a
                    href="#"
                    className="text-[14px] text-white/65 hover:text-white transition-colors"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Hours & Socials */}
          <div className="lg:col-span-3">
            <div className="bg-[#1B4332]/55 border border-white/10 rounded-2xl p-6">
              <h3 className="font-heading text-[15px] font-semibold text-white mb-4">
                Service Hours
              </h3>

              <div className="space-y-2.5 text-[13.5px] mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-white/60">Mon – Fri</span>
                  <span className="font-medium text-white">8:00 AM – 9:00 PM</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/60">Saturday</span>
                  <span className="font-medium text-white">9:00 AM – 6:00 PM</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/60">Sunday</span>
                  <span className="font-medium text-[#B89B72]">
                    Emergency only
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10">
                <p className="text-[12px] font-medium text-white/60 mb-3">
                  Follow us
                </p>
                <div className="flex gap-2.5">
                  {[
                    { Icon: Instagram, href: "#", label: "Instagram" },
                    { Icon: Twitter, href: "#", label: "Twitter" },
                    { Icon: Linkedin, href: "#", label: "LinkedIn" },
                  ].map(({ Icon, href, label }) => (
                    <a
                      key={label}
                      href={href}
                      aria-label={label}
                      className="w-9 h-9 bg-white/8 hover:bg-[#B89B72] hover:text-[#0F291E] border border-white/10 rounded-lg flex items-center justify-center text-white/85 transition-colors duration-200"
                    >
                      <Icon size={16} strokeWidth={1.75} />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4 text-[12.5px] text-white/55">
          <div className="flex items-center gap-3">
            <BrandLogo variant="light" size="xs" showWordmark={false} />
            <p>&copy; {year} Nest &amp; Nail Inc. Licensed &amp; Insured.</p>
          </div>

          <div className="flex items-center gap-5">
            <a href="#" className="hover:text-white transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-white transition-colors">
              Terms of Service
            </a>
            <a href="#" className="hover:text-white transition-colors">
              Support
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
