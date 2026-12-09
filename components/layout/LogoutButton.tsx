"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, LogOut } from "lucide-react";

export function LogoutButton() {
  const queryClient = useQueryClient();
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    // Clear cached data first, so the next person on this browser can't see
    // this user's wallet or transactions, even for a moment.
    queryClient.clear();
    await signOut({ callbackUrl: "/login" });
  }

  return (
    <button
      type="button"
      onClick={logout}
      disabled={pending}
      className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50"
    >
      {pending ? (
        <Loader2 className="size-5 animate-spin" aria-hidden />
      ) : (
        <LogOut className="size-5" aria-hidden />
      )}
      <span>{pending ? "Logging out..." : "Log Out"}</span>
    </button>
  );
}
