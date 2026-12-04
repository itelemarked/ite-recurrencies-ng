import { computed, signal } from "@angular/core";
import { toObservable } from "@angular/core/rxjs-interop";
import { catchError, distinctUntilChanged, filter, map, of, startWith, switchMap, tap } from "rxjs";
import { collection  } from "firebase/firestore";
import { FirebaseError } from "firebase/app";
import { fromCollectionSnapshot } from "@core/backends/firebase/firebase.utils";
import { STORE_ERROR_CODES_MAP } from "../store.types";
import type { RawData, StoreError, StoreErrorCode, StoreKey, StoreOperation, ValidatorGuard } from "../store.types";
import type { Firestore } from "firebase/firestore";
import type { AuthInterface } from "@core/auth/auth.types";



const ERROR_CODES: Record<string, StoreErrorCode> = {
  'not-found': 'not-found',
  'already-exists': 'already-exists',
  'invalid-argument': 'invalid-data',
  'aborted': 'conflict',
  'failed-precondition': 'conflict',
  'unauthenticated': 'unauthenticated',
  'permission-denied': 'permission-denied',
  'resource-exhausted': 'quota-exceeded',
  'unavailable': 'network',
  'deadline-exceeded': 'network',
  'unimplemented': 'unsupported-operation',
};


// const TO_COL_REF$ = {
//   'todos': (firestore: Firestore, auth: AuthInterface) => of(collection(firestore, 'todos')),
//   'modes': (firestore: Firestore, auth: AuthInterface) => of(collection(firestore, 'modes')),
//   'some-path-which-use-auth': (firestore: Firestore, auth: AuthInterface) => toObservable(auth.user).pipe(
//     map((user) => !user ? null : collection(firestore, `users/${user.uid}/some-path-which-use-auth`))
//   )
// }

// export function firebaseStoreFactory<T extends RawData>(key: StoreKey, firestore: Firestore, auth: AuthInterface): StoreInterface<T> {

//   // const todosColRef$ = of(collection(firestore, `todos`))
//   // const recurrenciesColRef$ = toObservable(auth.user).pipe(
//   //   map((user) => !user ? null : collection(firestore, `users/${user.uid}/recurrencies`))
//   // )
//   const colRef$ = TO_COL_REF$[key](firestore, auth)
//   const storeData$ = colRef$.pipe(
//     switchMap((colRef) => fromCollectionSnapshot(colRef).pipe(
//       // (...) update isLoading, errorhandling (update errors), shareReplay,...
//     ))
//   )

//   return {
//     isLoading: signal(true),
//     errors: signal([]),
//     getItems: (validators: ValidatorGuard<T> = (val): val is T => true) => signal([]),
//     getItem: (id: string, validators: ValidatorGuard<V> = (val): val is V => true) => signal(null),
//     addItem: (item: T) => {},
//     setItem: (id: string, item: T) => {},
//     updateItem: (id: string, changes: Partial<T>) => {},
//     deleteItem: (id: string) => {},
//     dismissError: (errorId: string) => {},
//   }
// }


type RawItem = RawData & { id: string }; // same shape fromCollectionSnapshot returns
// type RawItem = Metadata<RawData>

const STORE_PATHS = {
  'todos': () => 'todos',
  'modes': () => 'modes',
  'some-path': (uid) => (uid ? `users/${uid}/some-path` : null),
} as const satisfies Record<StoreKey, (uid: string | null) => string | null>;

function toStoreError(
  e: unknown,
  operation: StoreOperation,
  storeKey: StoreKey,
  itemId?: string,
): StoreError {
  const code: StoreErrorCode =
    e instanceof FirebaseError ? (ERROR_CODES[e.code] ?? 'unknown') : 'unknown';
  return {
    id: crypto.randomUUID(),
    code,
    message: STORE_ERROR_CODES_MAP[code].defaultMessage,
    operation,
    storeKey,
    itemId,
    cause: e,
  };
}

export function createFirebaseStoreAdapter<T extends RawData>(
  key: StoreKey,
  firestore: Firestore,
  auth: AuthInterface,
) {
  const isLoading = signal(true);
  const errors = signal<StoreError[]>([]);

  function addError(error: StoreError) {
    errors.update((list) => [...list, error]);
  }

  function dismissError(errorId: string) {
    errors.update((list) => list.filter((e) => e.id !== errorId));
  }

  // undefined = auth not resolved yet, so it is filtered out.
  const uid$ = toObservable(
    computed(() => (auth.isLoading() ? undefined : (auth.user()?.uid ?? null))),
  ).pipe(
    filter((uid): uid is string | null => uid !== undefined),
    distinctUntilChanged(),
  );

  const items$ = uid$.pipe(
    map((uid) => STORE_PATHS[key](uid)),
    distinctUntilChanged(),
    switchMap((path) => {
      // New path (or no path): previous read errors no longer apply.
      errors.update((list) => list.filter((e) => e.operation !== 'read'));

      if (path === null) {
        isLoading.set(false);
        return of([] as RawItem[]);
      }

      isLoading.set(true);
      return fromCollectionSnapshot(collection(firestore, path)).pipe(
        tap(() => isLoading.set(false)),
        // Inside the switchMap: an error ends only this listener, the next path starts a new one.
        catchError((e) => {
          addError(toStoreError(e, 'read', key));
          isLoading.set(false);
          return of([] as RawItem[]);
        }),
        // Clears the previous user's items while the new listener loads.
        startWith([] as RawItem[]),
      );
    }),
    map((items) => items.map(({ id, ...data }) => ({ meta: { id }, data }))),
  );

  // ...getItems/getItem (computeds on a single toSignal(items$)), write operations, return object
  return {
    isLoading: signal(true),
    errors: signal([]),
    getItems: (validators: ValidatorGuard<T> = (val): val is T => true) => signal([]),
    getItem: (id: string, validators: ValidatorGuard<T> = (val): val is T => true) => signal(null),
    addItem: (item: T) => {return},
    setItem: (id: string, item: T) => {return},
    updateItem: (id: string, changes: Partial<T>) => {return},
    deleteItem: (id: string) => {return},
    dismissError: (errorId: string) => {return},
  }
}

