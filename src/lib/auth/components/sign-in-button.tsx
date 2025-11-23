"use client";

import Link from "next/link";
import type { ReactNode } from "react";

interface SignInButtonProps {
  children: ReactNode;
  redirectUrl?: string;
}

export function SignInButton({ children, redirectUrl }: SignInButtonProps) {
  const href = redirectUrl
    ? `/sign-in?redirect_url=${encodeURIComponent(redirectUrl)}`
    : "/sign-in";

  return <Link href={href}>{children}</Link>;
}
