import React from "react";
import { AuthLayout } from "@/app/components/auth/AuthLayout";
import SignUpComponent from "@/app/(auth)/signup/signup-form";

async function SignupPage() {
  return (
    <AuthLayout
      headline="Better homes begin here."
      subtitle="Join a community of homeowners and skilled professionals."
      imageSrc="/images/auth-signup.jpg"
      imageAlt="Skilled craftsperson finishing a solid white oak countertop in a sunlit modern home"
    >
      <SignUpComponent role="client" />
    </AuthLayout>
  );
}

export default SignupPage;
