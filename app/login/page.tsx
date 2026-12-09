import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { LoginForm } from "@/components/auth/LoginForm";
import { authOptions } from "@/lib/auth";
import { safeRedirectPath } from "@/lib/safe-redirect";

export const metadata = {
  title: "Log in · Personal Finance Tracker",
};

type LoginPageProps = {
  searchParams: { callbackUrl?: string | string[]; error?: string | string[] };
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const callbackUrl = safeRedirectPath(searchParams.callbackUrl);

  // Already logged in: nothing to do here.
  const session = await getServerSession(authOptions);
  if (session) redirect(callbackUrl);

  // NextAuth sends people back here with ?error=... if a sign-in fails
  // outside the form (for example when JavaScript hasn't loaded yet).
  const initialError = searchParams.error
    ? "Sign-in failed. Check your details and try again."
    : undefined;

  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-slate-50 to-blue-50 p-4">
      <LoginForm callbackUrl={callbackUrl} initialError={initialError} />
    </div>
  );
}
