"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2 } from "lucide-react";
import { register, RegisterError } from "@/lib/api/auth";
import { registerSchema } from "@/lib/validation/register";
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

// The server's rules plus a confirmation field, which only the form needs.
const registerFormSchema = registerSchema
  .extend({ confirmPassword: z.string() })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type RegisterFormInput = z.input<typeof registerFormSchema>;
type RegisterFormValues = z.output<typeof registerFormSchema>;

const fields = ["name", "email", "password"] as const;

export function RegisterForm() {
  const router = useRouter();
  const queryClient = useQueryClient();

  // Set after the account exists and while the automatic login runs.
  const [signingIn, setSigningIn] = useState(false);

  const form = useForm<RegisterFormInput, unknown, RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });
  const { errors } = form.formState;

  const mutation = useMutation({
    mutationFn: register,
    onError: (error) => {
      if (!(error instanceof RegisterError)) return;
      // Show the server's messages under the matching inputs.
      if (error.status === 409) {
        form.setError("email", { message: error.message });
      }
      for (const field of fields) {
        const message = error.fieldErrors[field]?.[0];
        if (message) form.setError(field, { message });
      }
    },
  });

  function onSubmit(values: RegisterFormValues) {
    const { name, email, password } = values;

    mutation.mutate(
      { name: name ?? undefined, email, password },
      {
        onSuccess: async () => {
          setSigningIn(true);
          const result = await signIn("credentials", {
            email,
            password,
            redirect: false,
          }).catch(() => undefined);

          // The account exists either way; if the automatic login fails,
          // the login page still works.
          if (!result?.ok) {
            router.replace("/login");
            return;
          }

          queryClient.clear();
          router.replace("/dashboard");
          router.refresh();
        },
      }
    );
  }

  const busy = mutation.isPending || signingIn;
  // A 400 or 409 is already shown under the inputs.
  const generalError =
    mutation.isError &&
    !(
      mutation.error instanceof RegisterError &&
      (mutation.error.status === 400 || mutation.error.status === 409)
    )
      ? "Couldn't create your account. Please try again."
      : null;

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-xl">Create an account</CardTitle>
        <CardDescription>
          Start tracking your income and expenses.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-4"
          noValidate
        >
          <div className="space-y-2">
            <Label htmlFor="name">
              Name{" "}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </Label>
            <Input
              id="name"
              autoComplete="name"
              aria-invalid={!!errors.name}
              disabled={busy}
              {...form.register("name")}
            />
            {errors.name && (
              <p className="text-xs text-red-500">{errors.name.message}</p>
            )}
          </div>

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
              autoComplete="new-password"
              aria-invalid={!!errors.password}
              aria-describedby="password-hint"
              disabled={busy}
              {...form.register("password")}
            />
            {errors.password ? (
              <p className="text-xs text-red-500">{errors.password.message}</p>
            ) : (
              <p id="password-hint" className="text-xs text-muted-foreground">
                At least 8 characters.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm password</Label>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              aria-invalid={!!errors.confirmPassword}
              disabled={busy}
              {...form.register("confirmPassword")}
            />
            {errors.confirmPassword && (
              <p className="text-xs text-red-500">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          {generalError && (
            <p role="alert" className="text-sm text-red-500">
              {generalError}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={busy}>
            {busy && <Loader2 className="animate-spin" aria-hidden />}
            {signingIn
              ? "Logging you in..."
              : mutation.isPending
                ? "Creating account..."
                : "Create account"}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-center text-sm text-muted-foreground">
        Already have an account?&nbsp;
        <Link
          href="/login"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Log in
        </Link>
      </CardFooter>
    </Card>
  );
}
