import type { RegisterInput } from "@/lib/validation/register";

export type RegisteredUserDto = {
  id: string;
  email: string;
  name: string | null;
};

// Carries the server's per-field messages (400) and the HTTP status (409 when
// the email is taken), so the form can show each error under its input.
export class RegisterError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fieldErrors: Partial<Record<keyof RegisterInput, string[]>> = {}
  ) {
    super(message);
    this.name = "RegisterError";
  }
}

export async function register(
  input: RegisterInput
): Promise<RegisteredUserDto> {
  const res = await fetch("/api/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new RegisterError(
      typeof body.error === "string" ? body.error : "Failed to create account",
      res.status,
      body.fieldErrors ?? {}
    );
  }

  return res.json();
}
