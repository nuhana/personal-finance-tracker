import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { authOptions } from "@/lib/auth";

export const metadata = {
  title: "Sign up · Personal Finance Tracker",
};

export default async function RegisterPage() {
  // Already logged in: nothing to do here.
  const session = await getServerSession(authOptions);
  if (session) redirect("/dashboard");

  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-slate-50 to-blue-50 p-4">
      <RegisterForm />
    </div>
  );
}
