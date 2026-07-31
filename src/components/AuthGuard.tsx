"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";

export interface AuthGuardProps {
  children: React.ReactNode;
  /** Optional custom loading UI shown while the session is being verified */
  fallback?: React.ReactNode;
}

// NOTE: This must stay in sync with the key used in login/page.tsx and Navbar.tsx.
// Consider extracting to a shared src/lib/auth.ts constant to avoid drift.
const TOKEN_KEY = "antronaut_token";
const LOGIN_PATH = "/login";

interface DecodedToken {
  exp?: number;
  sub?: string;
  [key: string]: unknown;
}

// WARNING: This only decodes the JWT payload; it does NOT verify the signature.
// This check exists purely to improve UX (avoid flashing protected UI) and must
// never be relied upon as the actual security boundary. All real authorization
// (including signature verification and tenant/company scoping) must happen
// server-side on every API route / server action.
function decodeJwt(token: string): DecodedToken | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = payload.padEnd(payload.length + ((4 - (payload.length % 4)) % 4), "=");
    const json = typeof window !== "undefined" ? window.atob(padded) : "";
    return JSON.parse(json) as DecodedToken;
  } catch {
    return null;
  }
}

function readToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const fromStorage = window.localStorage.getItem(TOKEN_KEY);
    if (fromStorage) return fromStorage;
  } catch {
    // localStorage may be unavailable (private mode, SSR, etc.)
  }
  const match = document.cookie.match(new RegExp(`(?:^|; )${TOKEN_KEY}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function isTokenValid(token: string | null): boolean {
  if (!token) return false;
  const decoded = decodeJwt(token);
  if (!decoded) return false;
  if (typeof decoded.exp === "number") {
    const nowInSeconds = Date.now() / 1000;
    if (decoded.exp <= nowInSeconds) return false;
  }
  return true;
}

export default function AuthGuard({ children, fallback }: AuthGuardProps): JSX.Element | null {
  const router = useRouter();
  const [status, setStatus] = useState<"checking" | "authenticated" | "unauthenticated">(
    "checking"
  );

  const verify = useCallback(() => {
    const token = readToken();
    if (isTokenValid(token)) {
      setStatus("authenticated");
    } else {
      setStatus("unauthenticated");
      const redirectTarget =
        typeof window !== "undefined" ? window.location.pathname + window.location.search : "/";
      const params = new URLSearchParams();
      if (redirectTarget && redirectTarget !== LOGIN_PATH) {
        params.set("redirect", redirectTarget);
      }
      const query = params.toString();
      router.replace(query ? `${LOGIN_PATH}?${query}` : LOGIN_PATH);
    }
  }, [router]);

  useEffect(() => {
    verify();

    const handleStorage = (event: StorageEvent) => {
      if (event.key === TOKEN_KEY) {
        verify();
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [verify]);

  if (status === "checking") {
    if (fallback) return <>{fallback}</>;
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className="flex min-h-screen w-full flex-col items-center justify-center gap-4 bg-[var(--color-bg)] p-6"
      >
        <div className="w-full max-w-sm space-y-4">
          <Skeleton className="h-8 w-2/3 rounded-[var(--radius-md)]" />
          <Skeleton className="h-4 w-full rounded-[var(--radius-md)]" />
          <Skeleton className="h-4 w-5/6 rounded-[var(--radius-md)]" />
          <Skeleton className="h-32 w-full rounded-[var(--radius-md)]" />
        </div>
        <span className="text-sm text-[var(--color-muted-fg)]">Verifying your session…</span>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null;
  }

  return <>{children}</>;
}