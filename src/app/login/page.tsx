"use client";

import { useState, type FormEvent } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Button from "@/components/ui/button";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type SubmitStatus = "idle" | "loading" | "sent" | "error";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!EMAIL_REGEX.test(email)) {
      setStatus("error");
      setErrorMessage("Please enter a valid work email address.");
      return;
    }

    setStatus("loading");

    try {
      const response = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        throw new Error("Unable to send magic link. Please try again.");
      }

      setStatus("sent");
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error ? err.message : "Something went wrong. Please try again."
      );
    }
  };

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-[var(--color-bg)] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary)] text-lg font-semibold text-[var(--color-primary-foreground)]">
            A
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-fg)]">
            Antronaut Portal
          </h1>
          <p className="text-sm text-[var(--color-muted-foreground)]">
            Sign in to access your company&apos;s projects and files.
          </p>
        </div>

        <Card className="border-[var(--color-border)]">
          <CardHeader>
            <CardTitle>Welcome back</CardTitle>
            <CardDescription>
              We&apos;ll email you a secure magic link — no password needed.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {status === "sent" ? (
              <Alert>
                <AlertTitle>Check your inbox</AlertTitle>
                <AlertDescription>
                  We sent a sign-in link to <span className="font-medium">{email}</span>. Click
                  it to access your dashboard. The link expires in 15 minutes.
                </AlertDescription>
              </Alert>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="space-y-2">
                  <Label htmlFor="email">Work email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    aria-invalid={status === "error"}
                    aria-describedby={status === "error" ? "email-error" : undefined}
                    required
                  />
                </div>

                {status === "error" && errorMessage ? (
                  <Alert variant="destructive" id="email-error">
                    <AlertTitle>Sign-in failed</AlertTitle>
                    <AlertDescription>{errorMessage}</AlertDescription>
                  </Alert>
                ) : null}

                <Button
                  type="submit"
                  className="w-full"
                  disabled={status === "loading"}
                >
                  {status === "loading" ? "Sending link..." : "Send magic link"}
                </Button>
              </form>
            )}
          </CardContent>

          <CardFooter className="flex flex-col gap-2 border-t border-[var(--color-border)] pt-4">
            {status === "sent" ? (
              <Button
                variant="ghost"
                className="w-full"
                onClick={() => {
                  setStatus("idle");
                  setErrorMessage(null);
                }}
              >
                Use a different email
              </Button>
            ) : (
              <p className="text-center text-xs text-[var(--color-muted-foreground)]">
                Access is limited to invited company accounts. Contact your admin if you need
                access.
              </p>
            )}
          </CardFooter>
        </Card>

        <p className="text-center text-xs text-[var(--color-muted-foreground)]">
          By continuing you agree to our terms of service and privacy policy.
        </p>
      </div>
    </main>
  );
}