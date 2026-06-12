"use client";

import { useState } from "react";
import { ChevronDown, LogOut } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Popover } from "@/components/ui/popover";
import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/utils";

/** Display name: full name when available, otherwise the email. */
function getDisplayName(
  firstName: string | null,
  lastName: string | null,
  email: string
): string {
  const full = [firstName, lastName].filter(Boolean).join(" ").trim();
  return full || email;
}

/** Two-letter initials from the name, falling back to the email. */
function getInitials(
  firstName: string | null,
  lastName: string | null,
  email: string
): string {
  const first = firstName?.trim();
  const last = lastName?.trim();
  if (first || last) {
    return `${first?.[0] ?? ""}${last?.[0] ?? ""}`.toUpperCase();
  }
  return email.slice(0, 2).toUpperCase();
}

export default function UserMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  if (!user) return null;

  const displayName = getDisplayName(
    user.firstName,
    user.lastName,
    user.email
  );
  const initials = getInitials(user.firstName, user.lastName, user.email);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await logout();
    } finally {
      setOpen(false);
      setSigningOut(false);
    }
  };

  const trigger = (
    <button
      type="button"
      className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-muted"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-dims-primary bg-dims-primary/10 text-xs font-semibold text-black">
        {initials}
      </span>
      <Typography size="sm" className="max-w-[160px] truncate font-medium">
        {displayName}
      </Typography>
      <ChevronDown
        className={cn(
          "h-4 w-4 text-muted-foreground transition-transform",
          open && "rotate-180"
        )}
      />
    </button>
  );

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      trigger={trigger}
      align="right"
      side="bottom"
      contentClassName="min-w-[180px] rounded-md border bg-white py-1 shadow-md"
    >
      <button
        type="button"
        onClick={handleSignOut}
        disabled={signingOut}
        className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-destructive transition-colors hover:bg-muted disabled:opacity-60"
      >
        <LogOut className="h-4 w-4" />
        {signingOut ? "Signing out…" : "Sign Out"}
      </button>
    </Popover>
  );
}
