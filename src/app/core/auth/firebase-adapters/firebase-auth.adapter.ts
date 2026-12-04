// core/auth/firebase-adapters/firebase-adapter.ts
import { inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { delay, map, merge, startWith, Subject, take, tap } from 'rxjs';
import { FirebaseError } from 'firebase/app';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { FIREBASE_AUTH } from '@core/backends/firebase/firebase.config';
import { fromAuthStateChange } from '../../backends/firebase/firebase.utils';
import { AUTH_ERROR_CODES_MAP } from '../auth.types';
import type {AuthError, AuthErrorCode, AuthInterface, AuthUser} from '../auth.types';
import type {User} from 'firebase/auth';

const ERROR_CODES: Record<string, AuthErrorCode> = {
  'auth/invalid-credential': 'invalid-credentials',
  'auth/wrong-password': 'invalid-credentials',
  'auth/user-not-found': 'invalid-credentials',
  'auth/invalid-email': 'invalid-email',
  'auth/weak-password': 'weak-password',
  'auth/email-already-in-use': 'email-already-in-use',
  'auth/user-disabled': 'account-disabled',
  'auth/too-many-requests': 'too-many-requests',
  'auth/network-request-failed': 'network',
  'auth/operation-not-allowed': 'unsupported-operation',
};

function toAuthError(e: unknown, message?: string): AuthError {
  const code: AuthErrorCode = e instanceof FirebaseError 
    ? (ERROR_CODES[e.code] ?? 'unknown') 
    : 'unknown';
  const msg = message ?? AUTH_ERROR_CODES_MAP[code]['defaultMessage']
  return { code, message: msg, cause: e };
}

function toAuthUser(user: User): AuthUser {
  if (!user.email) {
    console.warn(
      `[auth] Firebase user ${user.uid} has no email, but email/password auth is expected.`,
    );
  }
  return { uid: user.uid, email: user.email ?? '' };
}

/** 
 * Adapter used in AuthService (entry point).
 * Based on firebase-auth.
 */
// export function createFirebaseAuthAdapter(): AuthInterface {
//   const auth = inject(FIREBASE_AUTH);

//   const isLoading = signal(true);
//   const error = signal<AuthError | null>(null);
//   const user = toSignal(
//     fromAuthStateChange(auth).pipe(
//       map((fbUser) => !fbUser ? null : toAuthUser(fbUser)),
//       // Fires on the first emission (persisted session resolved, or null): the initial load is over.
//       // Later emissions are harmless, since run() already manages isLoading for actions.
//       tap(() => isLoading.set(false)),
//     ), 
//     {initialValue: null}
//   )

//   async function run(action: () => Promise<unknown>) {
//     error.set(null);
//     isLoading.set(true);
//     try {
//       await action();
//     } catch (e) {
//       error.set(toAuthError(e));
//     } finally {
//       // Makes sure isLoading isn't stuck on true when no auth state change fires,
//       // e.g. logging in the same user as the current one, or logging out when unauthenticated.
//       // If auth state fires after the promise resolves, there can be a one-frame moment with isLoading false and user still null.
//       isLoading.set(false);
//     }
//   }

//   function login(email: string, password: string) {
//     run(() => signInWithEmailAndPassword(auth, email, password));
//   }

//   function signup(email: string, password: string) {
//     run(() => createUserWithEmailAndPassword(auth, email, password));
//   }

//   function logout() {
//     run(() => signOut(auth));
//   }

//   function clearError() {
//     error.set(null);
//   }

//   return {
//     isLoading: isLoading.asReadonly(),
//     error: error.asReadonly(),
//     user,
//     login,
//     signup,
//     logout,
//     clearError,
//   };
// }
export function createFirebaseAuthAdapter(): AuthInterface {
  const auth = inject(FIREBASE_AUTH);

  const initialLoadingCompleted$ = fromAuthStateChange(auth).pipe(take(1))
  const actionStart$ = new Subject<void>()
  const actionError$ = new Subject<AuthError>()
  const actionCompleted$ = new Subject<void>()
  const clearError$ = new Subject<void>()

  const isLoading$ = merge(
    initialLoadingCompleted$.pipe(map(() => false)), 
    actionStart$.pipe(map(() => true)),
    actionCompleted$.pipe(map(() => false))
  ).pipe(
    startWith(true),
  )

  const error$ = merge(
    actionStart$.pipe(map(() => null)),
    actionError$,
    actionStart$.pipe(map(() => null)),
  ).pipe(
    startWith(null)
  )

  const user = toSignal(
    fromAuthStateChange(auth).pipe(
      map((fbUser) => !fbUser ? null : toAuthUser(fbUser)),
      // Fires on the first emission (persisted session resolved, or null): the initial load is over.
      // Later emissions are harmless, since run() already manages isLoading for actions.
    ), 
    {initialValue: null}
  )

  async function run(action: () => Promise<unknown>) {
    actionStart$.next()
    try {
      await action();
    } catch (e) {
      actionError$.next(toAuthError(e))
    } finally {
      // Makes sure isLoading isn't stuck on true when no auth state change fires,
      // e.g. logging in the same user as the current one, or logging out when unauthenticated.
      // If auth state fires after the promise resolves, there can be a one-frame moment with isLoading false and user still null.
      actionCompleted$.next()
    }
  }

  function login(email: string, password: string) {
    run(() => signInWithEmailAndPassword(auth, email, password));
  }

  function signup(email: string, password: string) {
    run(() => createUserWithEmailAndPassword(auth, email, password));
  }

  function logout() {
    run(() => signOut(auth));
  }

  function clearError() {
    clearError$.next()
  }

  return {
    isLoading: toSignal(isLoading$, {requireSync: true}),
    error: toSignal(error$, {requireSync: true}),
    user,
    login,
    signup,
    logout,
    clearError,
  };
}