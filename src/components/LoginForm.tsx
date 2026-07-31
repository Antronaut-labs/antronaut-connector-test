"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail, Loader2, CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export interface LoginFormProps {
  /** Optional callback fired after a magic link request succeeds. */
  onSent?: (email: string) => void;
}

export default function LoginForm({ onSent }: LoginFormProps): JSX.Element {
  const [status, setStatus] = React.useState<
    "idle" | "loading" | "sent" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setStatus("loading");
    setErrorMessage(null);

    try {
      const res = await fetch("/api/auth/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: values.email }),
      });

      if (!res.ok) {
        throw new Error("Unable to send login link. Please try again.");
      }

      setStatus("sent");
      onSent?.(values.email);
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    }
  };

  return (
    <Card className="w-full max-w-sm border-[var(--color-border)] shadow-[var(--shadow-md)] rounded-[var(--radius-lg)]">
      <CardHeader className="space-y-1 text-center">
        <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary)]/10">
          <Mail className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
        </div>
        <CardTitle className="text-xl font-semibold">
          Sign in to your portal
        </CardTitle>
        <CardDescription>
          Enter your email and we&apos;ll send you a secure sign-in link.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {status === "sent" ? (
          <Alert>
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <AlertTitle>Check your inbox</AlertTitle>
            <AlertDescription>
              We sent a login link to{" "}
              <span className="font-medium text-inherit">
                {getValues("email")}
              </span>
              . The link expires in 15 minutes.
            </AlertDescription>
          </Alert>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
                disabled={status === "loading"}
                {...register("email")}
              />
              {errors.email ? (
                <p
                  id="email-error"
                  className="text-sm text-[var(--color-destructive)]"
                  role="alert"
                >
                  {errors.email.message}
                </p>
              ) : null}
            </div>

            {status === "error" && errorMessage ? (
              <Alert variant="destructive">
                <AlertTitle>Couldn&apos;t send link</AlertTitle>
                <AlertDescription>{errorMessage}</AlertDescription>
              </Alert>
            ) : null}

            <Button
              type="submit"
              className="w-full"
              disabled={status === "loading"}
            >
              {status === "loading" ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                  Sending link...
                </>
              ) : (
                "Send magic link"
              )}
            </Button>
          </form>
        )}
      </CardContent>

      <CardFooter className="flex flex-col gap-2 text-center">
        <p className="text-xs text-[var(--color-muted-foreground)]">
          Access is restricted to invited company accounts. Contact your
          administrator if you don&apos;t have access yet.
        </p>
        {status === "sent" ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setStatus("idle")}
          >
            Use a different email
          </Button>
        ) : null}
      </CardFooter>
    </Card>
  );
}