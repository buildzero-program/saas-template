"use client";

import { useClerk, useUser, useSignIn, useSignUp } from "@clerk/nextjs";
import type {
  AuthClientPort,
  AuthUser,
  OAuthOptions,
} from "../ports/auth-port";

export function useClerkAuthClient(): AuthClientPort {
  const { signOut } = useClerk();
  const { user, isLoaded } = useUser();
  const { signIn, isLoaded: signInLoaded } = useSignIn();
  const { signUp, isLoaded: signUpLoaded } = useSignUp();

  const authUser: AuthUser | null = user
    ? {
        id: user.id,
        email: user.emailAddresses[0]?.emailAddress ?? null,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.fullName,
        imageUrl: user.imageUrl,
        createdAt: user.createdAt ? new Date(user.createdAt) : null,
        updatedAt: user.updatedAt ? new Date(user.updatedAt) : null,
      }
    : null;

  const signInWithOAuth = async (options: OAuthOptions) => {
    if (!signIn || !signInLoaded) {
      throw new Error("Authentication not ready");
    }

    await signIn.authenticateWithRedirect({
      strategy: options.provider,
      redirectUrl: "/sso-callback",
      redirectUrlComplete: options.redirectUrl ?? "/dashboard",
    });
  };

  const signUpWithOAuth = async (options: OAuthOptions) => {
    if (!signUp || !signUpLoaded) {
      throw new Error("Authentication not ready");
    }

    await signUp.authenticateWithRedirect({
      strategy: options.provider,
      redirectUrl: "/sso-callback",
      redirectUrlComplete: options.redirectUrl ?? "/dashboard",
    });
  };

  return {
    user: authUser,
    isLoaded: isLoaded && signInLoaded && signUpLoaded,
    isSignedIn: !!authUser,
    signOut: async () => {
      await signOut();
    },
    signInWithOAuth,
    signUpWithOAuth,
  };
}
