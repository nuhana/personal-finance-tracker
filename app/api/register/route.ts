import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { DEFAULT_CATEGORIES, DEFAULT_WALLET } from "@/lib/default-data";
import { hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";

const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .max(100, "Name must be at most 100 characters")
    .optional()
    .transform((name) => name || null),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Enter a valid email address").max(254)),
  // The upper limit stops someone sending a huge "password" to make the
  // server spend time hashing it.
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be at most 128 characters"),
});

const emailTaken = () =>
  NextResponse.json(
    { error: "An account with this email already exists" },
    { status: 409 }
  );

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid sign-up data",
          // Per-field messages, e.g. { password: ["Password must be ..."] },
          // so the form can show each one under its input.
          fieldErrors: z.flattenError(parsed.error).fieldErrors,
        },
        { status: 400 }
      );
    }

    const { name, email, password } = parsed.data;

    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    if (existing) return emailTaken();

    const passwordHash = await hashPassword(password);

    // One nested write: the user, their wallet and their categories are
    // created together or not at all.
    const user = await prisma.user.create({
      data: {
        email,
        name,
        passwordHash,
        accounts: { create: { ...DEFAULT_WALLET, balance: 0 } },
        categories: { createMany: { data: DEFAULT_CATEGORIES } },
      },
      select: { id: true, email: true, name: true },
    });

    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    // Two sign-ups with the same email at the same moment can both pass the
    // check above; the unique index on User.email rejects the second one.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return emailTaken();
    }

    console.error("❌ Error registering user:", error);
    return NextResponse.json(
      { error: "Failed to create account" },
      { status: 500 }
    );
  }
}
