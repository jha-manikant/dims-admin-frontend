"use client";

import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import { useToast } from "@/components/common/toast/useToast";
import { ME_QUERY_KEY, useAuth } from "@/contexts/AuthContext";
import { googleCallback } from "@/lib/api/auth";
import { useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { status } = useAuth();
  const { toastError } = useToast();
  const [submitting, setSubmitting] = useState(false);

  // Already signed in => leave the login page.
  useEffect(() => {
    if (status === "authenticated") router.replace("/");
  }, [status, router]);

  const handleCredential = async (idToken: string) => {
    setSubmitting(true);
    try {
      await googleCallback(idToken);
      await queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
      router.replace("/");
    } catch (error) {
      toastError(error, "Sign-in failed");
      setSubmitting(false);
    }
  };

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden px-6"
      style={{
        background:
          "radial-gradient(ellipse 80% 80% at 50% 50%, rgba(47,193,175,0.45) 0%, rgba(47,193,175,0) 60%), linear-gradient(135deg, #0D1B36 0%, #0B2C3A 55%, #0D2230 100%)",
      }}
    >
      {/* Subtle constellation dot pattern overlay */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.35) 1px, transparent 1.6px)",
          backgroundSize: "42px 42px",
          maskImage:
            "radial-gradient(ellipse 90% 90% at 50% 50%, black 40%, transparent 85%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 90% 90% at 50% 50%, black 40%, transparent 85%)",
        }}
      />

      <div className="relative z-10 flex w-full max-w-md flex-col items-center gap-7 rounded-2xl border border-white/40 bg-white/80 p-10 text-center shadow-2xl backdrop-blur-xl">
        <Image
          src="/dims-logo.webp"
          alt="DIMS"
          width={256}
          height={67}
          priority
          className="h-12 w-auto"
        />

        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl font-semibold text-gray-900">Sign in</h1>
          <p className="text-sm text-gray-600">
            Access DIMS Survey Management System
          </p>
        </div>

        <GoogleSignInButton
          onCredential={handleCredential}
          disabled={submitting}
        />

        <p className="text-xs text-gray-500">
          Access is restricted to authorized organization members.
        </p>
      </div>
    </div>
  );
}
