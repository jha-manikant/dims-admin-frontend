import type { MeResponse } from "@/lib/api/types";
import { ALL_PERMISSION_KEYS } from "@/lib/auth/permissions";

/**
 * Dev-only auth bypass. When `NEXT_PUBLIC_DEV_AUTH_BYPASS=true`, the app runs as a
 * mock admin (all permissions) with no backend — so a developer can work on the
 * frontend without standing up the API + database + Google OAuth.
 *
 * Hard-gated to non-production: `process.env.NODE_ENV` is `"production"` under
 * `next build`/`next start`, so a production build ALWAYS ignores the flag and
 * requires real login, even if the env var is set by mistake.
 */
export const DEV_AUTH_BYPASS =
  process.env.NODE_ENV !== "production" &&
  process.env.NEXT_PUBLIC_DEV_AUTH_BYPASS === "true";

/** The identity + full permission set used while {@link DEV_AUTH_BYPASS} is on. */
export const MOCK_ME: MeResponse = {
  user: {
    id: "dev-bypass",
    email: "dev@propelius.tech",
    firstName: "Dev",
    lastName: "Admin",
    isActive: true,
    profileImageUrl: null,
    lastLoginAt: null,
  },
  // All permission strings — unlocks every gated menu/page (non-empty also avoids
  // the "pending role" screen).
  permissions: [...ALL_PERMISSION_KEYS],
};
