// core/auth/auth.types.ts
import type { Signal } from "@angular/core";

export type AuthUser = {
  email: string,
  uid: string
}

// export type AuthErrorCode =
//   // credentials / input
//   | 'invalid-credentials'          // wrong password OR unknown user (deliberately merged)
//   | 'invalid-email'
//   | 'weak-password'
//   | 'email-already-in-use'
//   // account state
//   | 'account-disabled'
//   | 'email-not-verified'
//   | 'account-exists-with-different-provider'
//   // session
//   | 'unauthenticated'              // no user / session expired / token invalid
//   | 'requires-recent-login'        // sensitive op (delete account, change password) needs re-auth
//   // flows
//   | 'invalid-action-code'          // expired/used reset or verification link
//   | 'cancelled'                    // user closed popup / aborted OAuth
//   // infrastructure
//   | 'too-many-requests'
//   | 'network'
//   | 'unsupported-operation'        // adapter can't do this (e.g. localStorage + OAuth)
//   | 'unknown';                     // fallback, always keep

export const AUTH_ERROR_CODES_MAP = {
  'invalid-credentials': { defaultMessage: 'Incorrect email or password.' },
  'invalid-email': { defaultMessage: 'Please enter a valid email address.' },
  'weak-password': { defaultMessage: 'The password is too weak.' },
  'email-already-in-use': { defaultMessage: 'An account with this email already exists.' },
  'account-disabled': { defaultMessage: 'This account has been disabled.' },
  'email-not-verified': { defaultMessage: 'Please verify your email address first.' },
  'account-exists-with-different-provider':{ defaultMessage: 'An account already exists with a different sign-in method.' },
  'unauthenticated': { defaultMessage: 'You are not signed in.' },
  'requires-recent-login': { defaultMessage: 'Please sign in again to continue.' },
  'invalid-action-code': { defaultMessage: 'This link is invalid or has expired.' },
  'cancelled': { defaultMessage: 'The sign-in was cancelled.' },
  'too-many-requests': { defaultMessage: 'Too many attempts. Please try again later.' },
  'network': { defaultMessage: 'Network error. Please check your connection.' },
  'unsupported-operation': { defaultMessage: 'This operation is not supported.' },
  'unknown': { defaultMessage: 'Something went wrong. Please try again.' },
} as const satisfies Record<string, {defaultMessage: string}>

export type AuthErrorCode = keyof typeof AUTH_ERROR_CODES_MAP


export type AuthError = {
  code: AuthErrorCode,
  message: string,
  cause?: unknown
}

export type AuthInterface = {
  readonly isLoading: Signal<boolean>;
  readonly error: Signal<AuthError | null>;
  readonly user: Signal<AuthUser | null>;
  login: (email: string, password: string) => void;
  signup: (email: string, password: string) => void;
  logout: () => void;
  clearError: () => void;
}