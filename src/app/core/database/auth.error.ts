import type { AppError } from "@core/app-error.types";

export const AUTH_ERROR_MAP = {
  INVALID_EMAIL: 'Enter a valid email address.', // (Sign-in, Sign-up)
  INVALID_CREDENTIALS: 'Email or password is incorrect. Check them and try again.', // (Sign-in)
  EMAIL_ALREADY_IN_USE: 'An account with this email address already exists. Try signing in instead.', // (Sign-up)
  WEAK_PASSWORD: 'The password must be at least 6 characters long.', // (Sign-up)
  TOO_MANY_REQUESTS: 'Too many attempts. Wait a few minutes and try again.', // (Sign-in, Sign-up)
  NETWORK_ERROR: "Can't reach the server. Check your connection and try again.", // (Sign-in, Sign-up, Sign-out)
  OPERATION_NOT_ALLOWED: 'Signing in with email and password is currently unavailable.', // (Sign-in, Sign-up) Developer error: the sign-in method is disabled in the backend configuration.
  UNMAPPED_AUTH_ERROR: 'Something went wrong. Please try again later.', // (Sign-in, Sign-up, Sign-out) Backend error without a mapping yet: check the logger and promote the code if it recurs.
  UNKNOWN_AUTH_ERROR: 'Something went wrong. Please try again later.', // (Sign-in, Sign-up, Sign-out) Not a backend error at all, e.g. a thrown string or a bug: check the logger.
} as const satisfies Record<string, string>;

export type AuthErrorCode = keyof typeof AUTH_ERROR_MAP;

export type AuthError = AppError<AuthErrorCode>

export function toAuthError(code: AuthErrorCode, cause?: unknown): AuthError {
  return {code, message: AUTH_ERROR_MAP[code], cause}
}