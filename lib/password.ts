import { z } from "zod";

/** Password rules shared by sign-up and change-password, client and server. */
export const strongPassword = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(72, "Password must be at most 72 characters.") // bcrypt limit
  .regex(/[A-Z]/, "Password must contain an uppercase letter.")
  .regex(/[0-9]/, "Password must contain a number.")
  .regex(/[^A-Za-z0-9]/, "Password must contain a special character (e.g. ! @ # $).");

export const PASSWORD_HINT = "8+ characters with an uppercase letter, a number and a symbol";

/** Returns the first problem with a password, or null when it is acceptable. */
export function passwordProblem(password: string): string | null {
  const result = strongPassword.safeParse(password);
  return result.success ? null : result.error.issues[0].message;
}

/** tRPC reports input errors as a JSON array of zod issues; show the first message. */
export function readableError(error: unknown, fallback = "Something went wrong. Please try again."): string {
  const message = error instanceof Error ? error.message : "";
  if (!message) return fallback;
  try {
    const issues = JSON.parse(message);
    if (Array.isArray(issues) && typeof issues[0]?.message === "string") return issues[0].message;
  } catch {
    // Plain-text message.
  }
  return message;
}
