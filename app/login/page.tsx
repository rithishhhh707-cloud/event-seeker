import React, { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";

export const metadata = {
  title: "Log in — Event Seeker",
};

export default function LoginPage() {
  return (
    <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
      <Suspense fallback={<div className="w-full max-w-[1000px] h-[580px] bg-white rounded-[24px] animate-pulse" />}>
        <AuthForm initialMode="login" />
      </Suspense>
    </div>
  );
}
