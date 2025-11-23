import { clerkAuthAdapter } from "./adapters/clerk-adapter";
import type { AuthPort } from "./ports/auth-port";

// Re-export types
export type { AuthUser, AuthSession, AuthPort } from "./ports/auth-port";

// Server-side auth instance
// To switch providers, just change the adapter here
export const auth: AuthPort = clerkAuthAdapter;
