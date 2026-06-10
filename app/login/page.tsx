"use client";

import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import { useToast } from "@/components/common/toast/useToast";
import { ME_QUERY_KEY, useAuth } from "@/contexts/AuthContext";
import { googleCallback } from "@/lib/api/auth";
import { useQueryClient } from "@tanstack/react-query";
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
    <div className="flex min-h-screen items-center justify-center bg-dims-neutral px-6">
      <div className="flex w-full max-w-md flex-col items-center gap-8 rounded-2xl bg-white p-10 shadow-sm">
        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-2xl font-semibold text-gray-900">DIMS Admin</h1>
          <p className="text-sm text-gray-500">
            Sign in with your organization Google account to continue.
          </p>
        </div>

        <GoogleSignInButton
          onCredential={handleCredential}
          disabled={submitting}
        />

        <p className="text-center text-xs text-gray-400">
          Access is restricted to authorized organization members.
        </p>
      </div>
    </div>
  );
}
