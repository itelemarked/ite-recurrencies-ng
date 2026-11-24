import { inject, Injectable, signal } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { Observable } from "rxjs";
import { FirebaseError } from "firebase/app";
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut  } from "firebase/auth";
import { toAuthError   } from "../auth.error";
import { FIREBASE_AUTH } from "./firebase-config";
import type {Auth} from "firebase/auth";
import type {AuthError, AuthErrorCode} from "../auth.error";
import type { AuthAdapterInterface, AuthUser } from "../auth.types";


export function fromAuthStateChange(auth: Auth): Observable<AuthUser | null> {
  return new Observable<AuthUser | null>((subscriber) =>
    // according docs, error and complete are never triggered
    onAuthStateChanged(auth, (user) => {
      if (user === null || user.email === null) {
        // email/password is the only sign-in method, so a missing email is not expected
        subscriber.next(null);
      } else {
        subscriber.next({ uid: user.uid, email: user.email });
      }
    }),
  );
}

const FIREBASE_AUTH_CODE_MAP: Record<string, AuthErrorCode> = {
  'auth/invalid-email': 'INVALID_EMAIL',
  'auth/missing-email': 'INVALID_EMAIL',
  'auth/invalid-credential': 'INVALID_CREDENTIALS',
  'auth/wrong-password': 'INVALID_CREDENTIALS',
  'auth/user-not-found': 'INVALID_CREDENTIALS',
  'auth/email-already-in-use': 'EMAIL_ALREADY_IN_USE',
  'auth/weak-password': 'WEAK_PASSWORD',
  'auth/too-many-requests': 'TOO_MANY_REQUESTS',
  'auth/network-request-failed': 'NETWORK_ERROR',
  'auth/operation-not-allowed': 'OPERATION_NOT_ALLOWED',
};

function toAuthErrorCode(error: unknown): AuthErrorCode {
  if (!(error instanceof FirebaseError)) {
    return 'UNKNOWN_AUTH_ERROR';
  }
  return FIREBASE_AUTH_CODE_MAP[error.code] ?? 'UNMAPPED_AUTH_ERROR';
}



@Injectable({ providedIn: 'root' })
export class FirebaseAuthAdapter implements AuthAdapterInterface {
  auth = inject(FIREBASE_AUTH);

  private readonly _isLoading = signal(true);
  private readonly _error = signal<AuthError | null>(null);

  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly user = toSignal(fromAuthStateChange(this.auth), { initialValue: null });

  constructor() {
    this.auth.authStateReady().finally(() => this._isLoading.set(false));
  }

  /**
   * Removes the three duplicated catch blocks and guarantees the loading logic is identical everywhere.
   * OnAuthStateChanged only fires when the user changes. Two cases succeed without any emission, so isLoading would stay true forever:
   * - logout while already signed out.
   * - login as the user who is already signed in.
   * The error is set before loading goes false, so the UI never shows “not loading, no error, no user” for a moment after a failure
   * Finally block covers success and error, including the no-emission cases.
   */
  private readonly run = (operation: () => Promise<unknown>): void => {
    this._error.set(null);
    this._isLoading.set(true);
    operation()
      .catch((err) => this._error.set(toAuthError(toAuthErrorCode(err), err)))
      .finally(() => this._isLoading.set(false));
  };

  login = (email: string, password: string): void =>
    this.run(() => signInWithEmailAndPassword(this.auth, email, password));

  signup = (email: string, password: string): void =>
    this.run(() => createUserWithEmailAndPassword(this.auth, email, password));

  logout = (): void =>
    this.run(() => signOut(this.auth));
}