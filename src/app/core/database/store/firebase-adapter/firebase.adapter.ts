// core/database/store/firebase-adapter/firebase.adapter.ts
import { inject, Injectable, signal  } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { EMPTY, ReplaySubject } from 'rxjs';
import { catchError, map, share, tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { addDoc, collection, deleteDoc, doc, setDoc, updateDoc, onSnapshot } from 'firebase/firestore';
import { omitProperty } from '@shared/utils/objects';
import { STORE_ID_FIELD         } from '../store.types';
import { createStoreError  } from '../store.errors';
import { FIREBASE_CONFIG  } from './firebase.config';
import { FIREBASE_STORE } from './firebase.init';
import { toStoreError } from './firebase.errors';
import type {StoreError} from '../store.errors';
import type {Signal} from '@angular/core';
import type {CollectionStore, CollectionStoreData, DocumentStore, DocumentStoreData, Identifiable, StoreAdapter, StoreCollectionKey, StoreDocumentKey, StoreReadValidator} from '../store.types';
import type {FirebaseStoreConfig} from './firebase.config';
import type { DocumentReference, Firestore, Query } from 'firebase/firestore';



const shareReplayWithDelay = <T>(config: FirebaseStoreConfig) => (source$: Observable<T>): Observable<T> => {
  return source$.pipe(
    share({
      connector: () => new ReplaySubject(1),
      resetOnError: true,
      resetOnComplete: true,
      resetOnRefCountZero: config.resetOnRefCountZero,
    }),
  )
}

/** Realtime listener on a collection or query. Each item gets the store-owned `_uid`. */
function fromCollectionSnapshot(query: Query): Observable<Identifiable<CollectionStoreData>[]> {
  return new Observable<Identifiable<CollectionStoreData>[]>((subscriber) =>
    onSnapshot(
      query,
      (snapshot) =>
        subscriber.next(snapshot.docs.map((d) => ({ ...d.data(), _uid: d.id }))),
      (error) => subscriber.error(error),
    ),
  );
}

/** Realtime listener on a single document. Emits `null` if it doesn't exist. */
function fromDocumentSnapshot(ref: DocumentReference): Observable<DocumentStoreData | null> {
  return new Observable<DocumentStoreData | null>((subscriber) =>
    onSnapshot(
      ref,
      (snapshot) => subscriber.next(snapshot.exists() ? snapshot.data() : null),
      (error) => subscriber.error(error),
    ),
  );
}

const DEFAULT_MAX_ERRORS = 20;

/** Pure updater factory: errors.update(pushError(error)) */
export const pushError =
  (error: StoreError, maxErrors = DEFAULT_MAX_ERRORS) =>
  (current: StoreError[]): StoreError[] => {
    const duplicate = current.some(
      (e) => e.code === error.code && e.operation === error.operation && e.storeKey === error.storeKey,
    );
    return duplicate ? current : [...current, error].slice(-maxErrors);
  };

/** Pure updater: errors.update(clearReadErrors), no argument needed */
export const clearReadErrors = (current: StoreError[]): StoreError[] =>
  current.filter((e) => e.operation !== 'read');

/** Pure updater factory: errors.update(removeError(id)) */
export const removeError =
  (id: string) =>
  (current: StoreError[]): StoreError[] =>
    current.filter((e) => e.id !== id);



const createFirebaseCollection = (firestore: Firestore) => (key: StoreCollectionKey): CollectionStore<CollectionStoreData> => {
  const config = FIREBASE_CONFIG.collections[key];
  const ref = collection(firestore, config.path());
  const isLoading = signal(true);
  const errors = signal<StoreError[]>([]);
  const rawData$ = fromCollectionSnapshot(ref).pipe(
    tap({
      subscribe: () => {
        isLoading.set(true)
        errors.update(clearReadErrors); 
      },
      next: () => isLoading.set(false),
    }),
    // TEMPO starts: delete when testing completed
    // tap({
    //   subscribe: () => console.log(`[shareListener subscribe for ${key}]`),
    //   unsubscribe: () => console.log(`[shareListener unsubscribe for ${key}]`)
    // }),
    // TEMPO ends
    catchError((err) => {
      errors.update(pushError(toStoreError(err, 'read', key)));
      isLoading.set(false);
      return EMPTY;
    }),
    shareReplayWithDelay(config)
  )

  function getItems<U extends CollectionStoreData = CollectionStoreData>(
    validator?: StoreReadValidator<U>,
  ): Signal<Identifiable<U>[]> {
    const items$ = validator
      ? rawData$.pipe(
          map((items) => {
            const valid: Identifiable<U>[] = [];
            const invalid: Identifiable<CollectionStoreData>[] = [];
            for (const item of items) {
              try {
                if (validator(item)) valid.push(item as Identifiable<U>);
                else invalid.push(item);
              } catch (err) {
                // a buggy validator must not kill the consumer's stream
                errors.update(pushError(createStoreError({ code: 'UNKNOWN_ERROR', operation: 'read', storeKey: key, cause: err })))
              }
            }
            if (invalid.length > 0) {
              errors.update(pushError(createStoreError({ code: 'INVALID_DATA', operation: 'read', storeKey: key, cause: invalid })))
            }
            return valid;
          }),
        )
      : (rawData$ as Observable<Identifiable<U>[]>); // with no validator, U is the default
    return toSignal(items$, { initialValue: [] });
  }

  function addItem(item: CollectionStoreData) {
    addDoc(ref, omitProperty(item, STORE_ID_FIELD))
      .catch((err) => errors.update(pushError(toStoreError(err, 'add', key))));
  }
  function setItem(id: string, item: CollectionStoreData) {
    setDoc(doc(ref, id), omitProperty(item, STORE_ID_FIELD))
      .catch((err) => errors.update(pushError(toStoreError(err, 'set', key))));
  }
  function updateItem(id: string, changes: Partial<CollectionStoreData>) {
    updateDoc(doc(ref, id), omitProperty(changes, STORE_ID_FIELD))
      .catch((err) => errors.update(pushError(toStoreError(err, 'update', key))));
  }
  function deleteItem(id: string) {
    deleteDoc(doc(ref, id))
      .catch((err) => errors.update(pushError(toStoreError(err, 'delete', key))));
  }

  function hasError() {
    return errors.length > 0
  }

  function deleteError(errorId: string) {
    errors.update(removeError(errorId))
  }

  return {
    isLoading: isLoading.asReadonly(),
    errors: errors.asReadonly(),
    getItems,
    addItem,
    setItem,
    updateItem,
    deleteItem,
    hasError,
    deleteError
  };

}

const createFirebaseDocument = (firestore: Firestore) => (key: StoreDocumentKey): DocumentStore<DocumentStoreData> => {
  const config = FIREBASE_CONFIG.documents[key];
  const ref = doc(firestore, config.path());
  const isLoading = signal(true);
  const errors = signal<StoreError[]>([]);
  const rawData$ = fromDocumentSnapshot(ref).pipe(
    tap({
      subscribe: () => {
        isLoading.set(true);
        errors.update(clearReadErrors);
      },
      next: () => isLoading.set(false),
    }),
    catchError((err) => {
      errors.update(pushError(toStoreError(err, 'read', key)));
      isLoading.set(false);
      return EMPTY;
    }),
    shareReplayWithDelay(config),
  );

  function getItem<U extends DocumentStoreData = DocumentStoreData>(
    validator?: StoreReadValidator<U>,
  ): Signal<U | null> {
    const item$ = validator
      ? rawData$.pipe(
          map((data): U | null => {
            if (data === null) return null;
            try {
              if (validator(data)) return data;
              errors.update(pushError(createStoreError({ code: 'INVALID_DATA', operation: 'read', storeKey: key, cause: data })));
            } catch (err) {
              // a buggy validator must not kill the consumer's stream
              errors.update(pushError(createStoreError({ code: 'UNKNOWN_ERROR', operation: 'read', storeKey: key, cause: err })));
            }
            return null;
          }),
        )
      : (rawData$ as Observable<U | null>); // with no validator, U is the default
    return toSignal(item$, { initialValue: null });
  }

  function setItem(data: DocumentStoreData) {
    setDoc(ref, data)
      .catch((err) => errors.update(pushError(toStoreError(err, 'set', key))));
  }
  function updateItem(changes: Partial<DocumentStoreData>) {
    updateDoc(ref, changes)
      .catch((err) => errors.update(pushError(toStoreError(err, 'update', key))));
  }
  function deleteItem() {
    deleteDoc(ref)
      .catch((err) => errors.update(pushError(toStoreError(err, 'delete', key))));
  }

  const hasError = () => errors().length > 0;
  const deleteError = (errorId: string) => errors.update(removeError(errorId));

  return {
    isLoading: isLoading.asReadonly(),
    errors: errors.asReadonly(),
    getItem,
    setItem,
    updateItem,
    deleteItem,
    hasError,
    deleteError,
  };
};


@Injectable({providedIn: 'root'})
export class FirebaseAdapter implements StoreAdapter {
  private readonly firestore = inject(FIREBASE_STORE);

  collection = createFirebaseCollection(this.firestore)
  document = createFirebaseDocument(this.firestore)
}




