import { map, Observable, switchMap } from "rxjs";
import { onSnapshot  } from "firebase/firestore";
import { FirebaseError } from "firebase/app";

import type {FirestoreErrorCode} from "firebase/firestore";
import type { CollectionReference, DocumentReference, SnapshotListenOptions} from "firebase/firestore";
import type { CollectionPathKey, DataValidator, DocumentPathKey, Identifiable, StoreAdapterInterface, StoreCollectionInterface, StoreDocumentFactory, StoreDocumentInterface} from "../store.types";
import type { StoreErrorCode } from "../store.error";
import { inject, Injectable } from "@angular/core";
import { AuthService } from "../auth.service";
import { FirebaseAuthAdapter } from "./firebase-auth.adapter";
import type { AuthAdapterInterface, AuthUser } from "../auth.types";
import { toObservable } from "@angular/core/rxjs-interop";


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
  'unavailable': 'NETWORK_ERROR',
  'deadline-exceeded': 'NETWORK_ERROR',
  'resource-exhausted': 'TOO_MANY_REQUESTS',
  'not-found': 'NOT_FOUND',
  'invalid-argument': 'UNMAPPED_STORE_ERROR',
  'failed-precondition': 'UNMAPPED_STORE_ERROR',
  'already-exists': 'UNMAPPED_STORE_ERROR',
  'aborted': 'UNMAPPED_STORE_ERROR',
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

// class FirebaseStoreDocument<T> implements StoreDocumentInterface<T> {
//   // todo
// }

// class FirebaseStoreCollection<T> implements StoreCollectionInterface<T> {
//   // todo
// }

const PATHS = {
  'recurrencies': (userId: string) => `users/${userId}/recurrencies`,
  'settings': (userId: string) => `users/${userId}/settings`,
} satisfies Record<CollectionPathKey | DocumentPathKey, (userId: string) => string>


function createDocumentFactory(
  auth: AuthAdapterInterface,
  firestore: Firestore,
): StoreDocumentFactory {
  const cache = new Map<DocumentPathKey, StoreDocumentInterface<object>>()
  const uid = computed(() => auth.user()?.uid ?? null)

  return <T extends object>(key: DocumentPathKey, validator: DataValidator<T> = acceptAny) => {
    const cached = cache.get(key)
    if (cached) return cached as StoreDocumentInterface<T>

    const item = signal<T | null>(null)
    const loading = signal(true)
    const readError = signal<StoreError | null>(null)
    const writeError = signal<StoreError | null>(null)

    toObservable(uid).pipe(
      tap(() => {
        item.set(null)
        readError.set(null)
      }),
      switchMap((currentUid) => {
        if (currentUid === null) {
          loading.set(false)
          return EMPTY
        }
        loading.set(true)
        const ref = doc(firestore, PATHS[key](currentUid)) as DocumentReference<T>
        return fromDocument(ref).pipe(
          catchError((err) => {
            loading.set(false)
            readError.set(toStoreError(toStoreErrorCode(err), err))
            return EMPTY
          }),
        )
      }),
      takeUntilDestroyed(),
    ).subscribe((data) => {
      loading.set(false)
      if (data === undefined) {
        item.set(null)
        readError.set(null)
      } else if (validator(data)) {
        item.set(data)
        readError.set(null)
      } else {
        item.set(null)
        readError.set(toStoreError('INVALID_DATA', data))
      }
    })

    const write = (operation: (ref: DocumentReference) => Promise<unknown>): void => {
      writeError.set(null)
      const currentUid = uid()
      if (currentUid === null) {
        writeError.set(toStoreError('PERMISSION_DENIED'))
        return
      }
      operation(doc(firestore, PATHS[key](currentUid)))
        .catch((err) => writeError.set(toStoreError(toStoreErrorCode(err), err)))
    }

    const handle: StoreDocumentInterface<T> = {
      item: item.asReadonly(),
      isLoading: computed(() => auth.isLoading() || loading()),
      readError: readError.asReadonly(),
      writeError: writeError.asReadonly(),
      setDoc: (data) => write((ref) => fsSetDoc(ref, data)),
      updateDoc: (changes) => write((ref) => fsUpdateDoc(ref, changes)),
      deleteDoc: () => write((ref) => fsDeleteDoc(ref)),
    }
    cache.set(key, handle)
    return handle
  }
}

@Injectable({ providedIn: 'root' })
export class FirebaseStoreAdapter implements StoreAdapterInterface {
  private readonly auth = inject(AuthService)
  private readonly firestore = inject(FIRESTORE)

  readonly document = createDocumentFactory(this.auth, this.firestore)
  // readonly collection = createCollectionFactory(this.auth, this.firestore)
}