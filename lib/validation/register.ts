import * as z from "zod";

// Sign-up rules, shared by the form (components/auth/RegisterForm.tsx) and
// the API (app/api/register/route.ts), so both always check the same things.
// The server still checks again: the form can be bypassed.
export const registerSchema = z.object({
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
    .pipe(z.email("Enter a valid email address").max(254, "Email is too long")),
  // The upper limit stops someone sending a huge "password" to make the
  // server spend time hashing it.
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be at most 128 characters"),
});

export type RegisterInput = z.input<typeof registerSchema>;
