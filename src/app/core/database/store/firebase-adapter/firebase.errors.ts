// firebase-adapter/firebase.errors.ts
import { FirestoreError } from 'firebase/firestore';
import { createStoreError } from '../store.errors';
import type { FirestoreErrorCode } from 'firebase/firestore';
import type { StoreError, StoreErrorCode, StoreOperation } from '../store.errors';
import type { StoreKey } from '../store.types';

/** Store codes a Firestore error may be mapped to (the other codes are raised by the store itself). */
type FirebaseMappedCode = Exclude<StoreErrorCode, 'UNMAPPED_ERROR' | 'UNKNOWN_ERROR' | 'INVALID_DATA'>;

/** Every Firestore code the adapter maps. Anything not listed becomes UNMAPPED_ERROR. */
const FIREBASE_TO_STORE_ERROR_CODE = {
  'permission-denied': 'PERMISSION_DENIED',
  'unauthenticated': 'UNAUTHENTICATED',
  'not-found': 'NOT_FOUND',
  'already-exists': 'ALREADY_EXISTS',
  'unavailable': 'UNAVAILABLE',
  'deadline-exceeded': 'UNAVAILABLE',
  'resource-exhausted': 'QUOTA_EXCEEDED',
} as const satisfies Partial<Record<FirestoreErrorCode, FirebaseMappedCode>>;

export function toStoreError(err: unknown, operation: StoreOperation, storeKey: StoreKey): StoreError {
  if (!(err instanceof FirestoreError)) {
    return createStoreError({ code: 'UNKNOWN_ERROR', operation, storeKey, cause: err });
  }

  const code: FirebaseMappedCode | undefined =
    FIREBASE_TO_STORE_ERROR_CODE[err.code as keyof typeof FIREBASE_TO_STORE_ERROR_CODE];

  return createStoreError({ code: code ?? 'UNMAPPED_ERROR', operation, storeKey, cause: err });
}