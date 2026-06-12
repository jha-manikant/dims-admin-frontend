"use client";

import StatusCard from "@/components/common/StatusCard";
import { ShieldAlert } from "lucide-react";
import { useRouter } from "next/navigation";

interface NoAccessCardProps {
  /** Override the default message (e.g. "...to view labs."). */
  message?: string;
}

/**
 * Full-height empty state shown when the current user lacks the View permission
 * for a page. UX-only — the backend still enforces authorization on every call.
 */
export default function NoAccessCard({
  message = "You don't have permission to view this page.",
}: NoAccessCardProps) {
  const router = useRouter();

  return (
    <div className="flex h-full items-center justify-center p-6">
      <StatusCard
        status="teal"
        icon={ShieldAlert}
        title="Access restricted"
        message={message}
        actions={[
          { label: "Go to Dashboard", onClick: () => router.push("/") },
        ]}
        className="w-full max-w-md"
      />
    </div>
  );
}
