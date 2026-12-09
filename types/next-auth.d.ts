import type { DefaultSession } from "next-auth";

// Adds the user's id to the session type (set in the session callback in
// lib/auth.ts).
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
    } & DefaultSession["user"];
  }
}
