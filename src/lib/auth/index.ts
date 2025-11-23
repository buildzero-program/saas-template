// Re-export types
export type { AuthUser, AuthSession, AuthPort, AuthClientPort } from "./ports/auth-port";

// Client-side exports only
export { useAuth } from "./hooks/use-auth";
export { AuthProvider } from "./components/auth-provider";
export { UserButton } from "./components/user-button";
export { SignInButton } from "./components/sign-in-button";
export { SignUpButton } from "./components/sign-up-button";
