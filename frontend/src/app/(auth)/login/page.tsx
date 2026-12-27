import React from "react";
import Link from "next/link";
import { AuthLayout } from "@/app/components/auth/AuthLayout";
import { AuthHeader } from "@/app/components/auth/AuthHeader";
import { LoginForm } from "./Login-form";

const LoginPage = () => {
  return (
    <AuthLayout
      headline="Your home, in good hands."
      subtitle="Find skilled professionals and manage your home services in one place."
      imageSrc="/images/auth-bg.png"
      imageAlt="Sunlit contemporary living room with natural oak wood and linen interiors"
    >
      <div className="space-y-7">
        <AuthHeader
          title="Welcome back"
          subtitle="Sign in to manage your bookings and services."
        />

        <LoginForm />

        <p className="text-center text-[14px] text-[#66736B] pt-1">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="font-semibold text-[#0F291E] hover:text-[#2D6A4F] underline underline-offset-4 decoration-[#B89B72]/70 hover:decoration-[#2D6A4F] transition-colors"
          >
            Create an account
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
};

export default LoginPage;
