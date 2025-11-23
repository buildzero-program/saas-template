import { auth, currentUser } from "@clerk/nextjs/server";
import type { AuthPort, AuthUser, AuthSession } from "../ports/auth-port";

export class ClerkAuthAdapter implements AuthPort {
  async getUser(): Promise<AuthUser | null> {
    const user = await currentUser();

    if (!user) return null;

    return {
      id: user.id,
      email: user.emailAddresses[0]?.emailAddress ?? null,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: user.fullName,
      imageUrl: user.imageUrl,
      createdAt: user.createdAt ? new Date(user.createdAt) : null,
      updatedAt: user.updatedAt ? new Date(user.updatedAt) : null,
    };
  }

  async getSession(): Promise<AuthSession | null> {
    const { userId, sessionId } = await auth();

    return {
      userId,
      sessionId,
    };
  }

  async getUserId(): Promise<string | null> {
    const { userId } = await auth();
    return userId;
  }

  async isAuthenticated(): Promise<boolean> {
    const { userId } = await auth();
    return !!userId;
  }
}

export const clerkAuthAdapter = new ClerkAuthAdapter();
