"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const loginSchema = z.object({
  email: z.string().trim().min(1, "Email is required"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

type LoginFormProps = {
  // Already checked by safeRedirectPath() on the server.
  callbackUrl: string;
  // Set when NextAuth sent the user here after a failed sign-in.
  initialError?: string;
};

export function LoginForm({ callbackUrl, initialError }: LoginFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [pending, setPending] = useState<"credentials" | "demo" | null>(null);
  const [error, setError] = useState<string | null>(initialError ?? null);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const { errors } = form.formState;

  async function login(
    provider: "credentials" | "demo",
    values?: LoginFormValues
  ) {
    setPending(provider);
    setError(null);

    try {
      // redirect: false keeps the user on this page if it fails, so the
      // error can be shown next to the form.
      const result = await signIn(provider, { ...values, redirect: false });

      if (!result?.ok) {
        setError(
          provider === "demo"
            ? "The demo account isn't available right now."
            : // Same message for an unknown email and a wrong password, so
              // the form doesn't reveal which emails have an account.
              "Invalid email or password."
        );
        setPending(null);
        return;
      }

      // Drop anything cached while signed out (or by a previous user).
      queryClient.clear();
      router.replace(callbackUrl);
      router.refresh();
      // pending stays set while the next page loads, so the buttons stay
      // disabled and can't send a second sign-in.
    } catch {
      setError("Couldn't reach the server. Check your connection.");
      setPending(null);
    }
  }

  const busy = pending !== null;

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-xl">Welcome back</CardTitle>
        <CardDescription>Log in to your finance tracker.</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <form
          onSubmit={form.handleSubmit((values) => login("credentials", values))}
          className="space-y-4"
          noValidate
        >
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={!!errors.email}
              disabled={busy}
              {...form.register("email")}
            />
            {errors.email && (
              <p className="text-xs text-red-500">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              aria-invalid={!!errors.password}
              disabled={busy}
              {...form.register("password")}
            />
            {errors.password && (
              <p className="text-xs text-red-500">{errors.password.message}</p>
            )}
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-500">
              {error}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={busy}>
            {pending === "credentials" && (
              <Loader2 className="animate-spin" aria-hidden />
            )}
            {pending === "credentials" ? "Logging in..." : "Log in"}
          </Button>
        </form>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          or
          <span className="h-px flex-1 bg-border" />
        </div>

        <div className="space-y-2">
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={busy}
            onClick={() => login("demo")}
          >
            {pending === "demo" ? (
              <Loader2 className="animate-spin" aria-hidden />
            ) : (
              <Sparkles aria-hidden />
            )}
            {pending === "demo" ? "Opening demo..." : "Try the demo"}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            No sign-up needed. The demo account is shared, so don&apos;t enter
            personal data.
          </p>
        </div>
      </CardContent>

      <CardFooter className="justify-center text-sm text-muted-foreground">
        Don&apos;t have an account?&nbsp;
        <Link
          href="/register"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Sign up
        </Link>
      </CardFooter>
    </Card>
  );
}
