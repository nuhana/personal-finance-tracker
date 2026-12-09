import { hash, verify } from "@node-rs/argon2";

// Argon2id with the library defaults (m=19456 KiB, t=2, p=1), which match
// the OWASP recommendation. The parameters are stored inside each hash, so
// they can be raised later without breaking existing passwords.
export function hashPassword(password: string): Promise<string> {
  return hash(password);
}

export async function verifyPassword(
  passwordHash: string,
  password: string
): Promise<boolean> {
  try {
    return await verify(passwordHash, password);
  } catch {
    // A malformed hash in the database counts as a failed login, not a crash.
    return false;
  }
}

// A real hash of a random password, computed once. Login checks it when the
// email doesn't exist, so a wrong email takes as long as a wrong password and
// response times don't reveal which emails are registered.
let dummyHash: Promise<string> | undefined;
export function getDummyHash(): Promise<string> {
  dummyHash ??= hash(crypto.randomUUID());
  return dummyHash;
}
