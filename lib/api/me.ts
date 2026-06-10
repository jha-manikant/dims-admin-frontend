import { apiGet } from "./client";
import type { MeResponse } from "./types";

/** Identity + current permission snapshot. Empty permissions => pending role. */
export const getMe = () =>
  apiGet<MeResponse>("/me", { skipAuthRedirect: true });
