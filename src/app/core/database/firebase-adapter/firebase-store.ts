import { CollectionReference, DocumentReference, onSnapshot, SnapshotListenOptions, type FirestoreErrorCode } from "firebase/firestore";
import { Observable } from "rxjs";

import { Identifiable, type StoreErrorCode } from "../store.types";
import { FirebaseError } from "firebase/app";


/** T extends object & { id?: never }: the expected data (type T) shouldn't have an id property */
function fromDocument<T extends object & { id?: never }>(
  documentRef: DocumentReference<T>,
  options: SnapshotListenOptions = {},
): Observable<T | undefined> {
  return new Observable<T | undefined>((subscriber) => {
    const unsubscribe = onSnapshot(
      documentRef,
      options,
      (snapshot) => subscriber.next(snapshot.data()),
      (error) => subscriber.error(error),
    );
    return unsubscribe;
  });
}

/** T extends object & { id?: never }: the expected data (type T) shouldn't have an id property */
function fromCollection<T extends object & { id?: never }>(
  collectionRef: CollectionReference<T>,
  options: SnapshotListenOptions = {},
): Observable<Identifiable<T>[]> {
  return new Observable<Identifiable<T>[]>((subscriber) => {
    const unsubscribe = onSnapshot(
      collectionRef,
      options,
      (snapshot) =>
        subscriber.next(
          snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })),
        ),
      (error) => subscriber.error(error),
    );
    return unsubscribe;
  });
}

const FIRESTORE_CODE_MAP: Record<FirestoreErrorCode, StoreErrorCode> = {
  'permission-denied': 'PERMISSION_DENIED',
  'unauthenticated': 'PERMISSION_DENIED',
  'unavailable': 'UNAVAILABLE',
  'deadline-exceeded': 'UNAVAILABLE',
  'invalid-argument': 'INVALID_QUERY',
  'failed-precondition': 'INVALID_QUERY',
  'not-found': 'NOT_FOUND',
  'already-exists': 'UNMAPPED_STORE_ERROR',
  'aborted': 'UNMAPPED_STORE_ERROR',
  'resource-exhausted': 'UNMAPPED_STORE_ERROR',
  'cancelled': 'UNMAPPED_STORE_ERROR',
  'unknown': 'UNMAPPED_STORE_ERROR',
  'internal': 'UNMAPPED_STORE_ERROR',
  'data-loss': 'UNMAPPED_STORE_ERROR',
  'unimplemented': 'UNMAPPED_STORE_ERROR',
  'out-of-range': 'UNMAPPED_STORE_ERROR',
};

function toStoreErrorCode(error: unknown): StoreErrorCode {
  if (!(error instanceof FirebaseError)) {
    return 'UNKNOWN_STORE_ERROR';
  }
  return FIRESTORE_CODE_MAP[error.code as FirestoreErrorCode] ?? 'UNMAPPED_STORE_ERROR';
}

