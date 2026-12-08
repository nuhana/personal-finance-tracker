import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getDummyHash, verifyPassword } from "@/lib/password";

// Created by prisma/seed.ts. It has no password: the only way in is the
// "demo" provider below.
export const DEMO_USER_ID = "cmi5zz74k00007q4skczcm7ad";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1),
});

export const authOptions: NextAuthOptions = {
  // Credentials providers only work with JWT sessions in NextAuth v4.
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        const user = await prisma.user.findUnique({ where: { email } });

        // Always run one hash check, even for unknown emails or accounts
        // without a password, so the response time is the same either way.
        const valid = await verifyPassword(
          user?.passwordHash ?? (await getDummyHash()),
          password
        );
        if (!user?.passwordHash || !valid) return null;

        return { id: user.id, email: user.email, name: user.name };
      },
    }),
    CredentialsProvider({
      id: "demo",
      name: "Demo",
      credentials: {},
      async authorize() {
        const user = await prisma.user.findUnique({
          where: { id: DEMO_USER_ID },
        });
        if (!user) return null;
        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
  callbacks: {
    // On sign-in NextAuth sets token.sub to the user's id; copy it onto the
    // session so server code can read session.user.id.
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
  },
};
