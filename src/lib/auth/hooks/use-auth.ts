"use client";

import { useClerkAuthClient } from "../adapters/clerk-client-adapter";
import type { AuthClientPort } from "../ports/auth-port";

// To switch providers, change the hook implementation here
export function useAuth(): AuthClientPort {
  return useClerkAuthClient();
}
