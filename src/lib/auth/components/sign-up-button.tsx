"use client";

import Link from "next/link";
import type { ReactNode } from "react";

interface SignUpButtonProps {
  children: ReactNode;
  redirectUrl?: string;
}

export function SignUpButton({ children, redirectUrl }: SignUpButtonProps) {
  const href = redirectUrl
    ? `/sign-up?redirect_url=${encodeURIComponent(redirectUrl)}`
    : "/sign-up";

  return <Link href={href}>{children}</Link>;
}
