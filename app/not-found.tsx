"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

/**
 * An unplugged power cable: a wire entering from the left, a gap with a few
 * "spark" marks, then the plug (prongs + body) with its cable exiting right.
 * Uses `currentColor`, so the color is driven by the parent's text color.
 */
function UnpluggedCable({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 760 90"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Socket-side wire */}
      <line
        x1="0"
        y1="45"
        x2="300"
        y2="45"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Spark marks across the disconnected gap */}
      <g stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        <line x1="332" y1="36" x2="332" y2="46" />
        <line x1="327" y1="41" x2="337" y2="41" />
        <line x1="356" y1="56" x2="356" y2="64" />
        <line x1="352" y1="60" x2="360" y2="60" />
      </g>
      <circle cx="348" cy="33" r="3" stroke="currentColor" strokeWidth="2" />
      <circle cx="366" cy="49" r="2.5" fill="currentColor" />

      {/* Plug prongs (pointing back toward the gap) */}
      <rect x="392" y="29" width="26" height="8" rx="4" fill="currentColor" />
      <rect x="392" y="53" width="26" height="8" rx="4" fill="currentColor" />

      {/* Plug body */}
      <rect x="416" y="19" width="58" height="52" rx="16" fill="currentColor" />

      {/* Cable-side wire */}
      <line
        x1="474"
        y1="45"
        x2="760"
        y2="45"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="flex h-full min-h-[70vh] flex-col items-center justify-center p-6 text-center">
      <div className="relative flex w-full max-w-2xl flex-col items-center">
        <span className="bg-gradient-to-b from-dims-primary to-dims-bg-dark bg-clip-text text-[120px] font-extrabold leading-none text-transparent sm:text-[160px]">
          404
        </span>
        <UnpluggedCable className="-mt-6 w-full text-dims-primary sm:-mt-10" />
      </div>

      <h2 className="mt-8 text-2xl font-bold text-dims-text-dark">
        Page Not Found
      </h2>
      <p className="mt-2 max-w-md text-base leading-relaxed text-gray-500">
        Sorry, the page you&apos;re looking for does not exist or has been
        moved. Please go back to the dashboard.
      </p>

      <Button
        size="lg"
        tone="teal"
        className="mt-7 w-full max-w-sm rounded-full"
        onClick={() => router.push("/")}
      >
        Go back Home
      </Button>
    </div>
  );
}
