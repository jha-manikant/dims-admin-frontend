"use client";

import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Clock } from "lucide-react";

export default function PendingRoleScreen() {
  const { user, logout } = useAuth();

  return (
    <div className="flex h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-dims-primary-tint">
        <Clock className="text-dims-primary" size={28} />
      </div>
      <h1 className="text-xl font-semibold text-gray-900">
        Your account is awaiting role assignment
      </h1>
      <p className="max-w-md text-sm text-gray-600">
        {user?.email ? <span className="font-medium">{user.email}</span> : "You"}{" "}
        has signed in successfully, but no role has been assigned yet. An
        administrator needs to grant you access before you can use the portal.
      </p>
      <Button variant="outline" onClick={() => logout()}>
        Sign out
      </Button>
    </div>
  );
}
