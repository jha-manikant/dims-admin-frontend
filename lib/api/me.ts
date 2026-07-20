import { DEV_AUTH_BYPASS, MOCK_ME } from "@/lib/auth/devBypass";
import { apiGet } from "./client";
import type { MeResponse } from "./types";

/** Identity + current permission snapshot. Empty permissions => pending role. */
export const getMe = (): Promise<MeResponse> =>
  DEV_AUTH_BYPASS
    ? Promise.resolve(MOCK_ME)
    : apiGet<MeResponse>("/me", { skipAuthRedirect: true });
