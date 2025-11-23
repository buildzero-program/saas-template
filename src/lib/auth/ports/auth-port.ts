export interface AuthUser {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  fullName: string | null;
  imageUrl: string | null;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface AuthSession {
  userId: string | null;
  sessionId: string | null;
}

// OAuth Types
export type OAuthProvider = "oauth_google" | "oauth_github";

export interface OAuthOptions {
  provider: OAuthProvider;
  redirectUrl?: string;
}

// Server-side Auth Port
export interface AuthPort {
  getUser(): Promise<AuthUser | null>;
  getSession(): Promise<AuthSession | null>;
  getUserId(): Promise<string | null>;
  isAuthenticated(): Promise<boolean>;
}

// Client-side Auth Port
export interface AuthClientPort {
  // State
  user: AuthUser | null;
  isLoaded: boolean;
  isSignedIn: boolean;

  // Actions
  signOut(): Promise<void>;

  // OAuth
  signInWithOAuth(options: OAuthOptions): Promise<void>;
  signUpWithOAuth(options: OAuthOptions): Promise<void>;
}
