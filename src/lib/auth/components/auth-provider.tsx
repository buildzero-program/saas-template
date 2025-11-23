"use client";

import { ClerkProvider } from "@clerk/nextjs";
import type { ReactNode } from "react";

interface AuthProviderProps {
  children: ReactNode;
}

// To switch providers, change the provider component here
export function AuthProvider({ children }: AuthProviderProps) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#ffffff",
          colorBackground: "#09090b",
          colorInputBackground: "#18181b",
          colorInputText: "#fafafa",
        },
      }}
    >
      {children}
    </ClerkProvider>
  );
}
