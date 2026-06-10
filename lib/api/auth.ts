import { apiPost } from "./client";
import type { AuthCallbackResponse } from "./types";

/** Exchange a Google ID token for a server-side session cookie. */
export const googleCallback = (idToken: string) =>
  apiPost<AuthCallbackResponse>(
    "/auth/google/callback",
    { idToken },
    { skipAuthRedirect: true }
  );

/** Destroy the session and clear the cookie. Safe without an active session. */
export const logout = () =>
  apiPost<{ success: true }>("/auth/logout", undefined, {
    skipAuthRedirect: true,
  });
