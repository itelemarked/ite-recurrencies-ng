// core/database/store/firebase-adapter/firebase.adapter.ts
import { inject, Injectable, signal  } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { EMPTY, ReplaySubject } from 'rxjs';
import { catchError, map, share, tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import {addDoc, collection, deleteDoc, doc, setDoc, updateDoc, onSnapshot, FirestoreError} from 'firebase/firestore';
import { omitProperty } from '@shared/utils/objects';
import { STORE_ID_FIELD         } from '../store.types';
import { FIREBASE_CONFIG  } from './firebase.config';
import { FIRESTORE } from './firebase.init';
import type {Signal} from '@angular/core';
import type {CollectionStore, CollectionStoreData, DocumentStore, DocumentStoreData, Identifiable, StoreAdapter, StoreCollectionKey, StoreDocumentKey, StoreReadValidator} from '../store.types';
import type {FirebaseStoreConfig} from './firebase.config';
import type { DocumentReference, Firestore, Query } from 'firebase/firestore';


// TEMPO starts: basic error handling for the moment...
const addError = (newError: unknown) => (currentErrors: string[] | null): string[] => {
  const code =
    newError instanceof FirestoreError ? newError.code :
    newError instanceof Error ? newError.message : 'unknown-error';
  return [...(currentErrors ?? []), code];
};
// TEMPO ends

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

const createFirebaseCollection = (firestore: Firestore) => (key: StoreCollectionKey): CollectionStore<CollectionStoreData> => {
  const config = FIREBASE_CONFIG.collections[key];
  const ref = collection(firestore, config.path());
  const isLoading = signal(true);
  const errors = signal<string[] | null>(null);
  const rawData$ = fromCollectionSnapshot(ref).pipe(
    tap({
      subscribe: () => isLoading.set(true),
      next: () => isLoading.set(false),
    }),
    // TEMPO starts: delete when testing completed
    tap({
      subscribe: () => console.log(`[shareListener subscribe for ${key}]`),
      unsubscribe: () => console.log(`[shareListener unsubscribe for ${key}]`)
    }),
    // TEMPO ends
    catchError((err) => {
      errors.update(addError(err))
      isLoading.set(false);
      return EMPTY;
    }),
    shareReplayWithDelay(config)
  )

  function getItems(): Signal<Identifiable<CollectionStoreData>[]>;
  function getItems<U extends CollectionStoreData>(validator: StoreReadValidator<U>): Signal<Identifiable<U>[]>;
  function getItems(validator?: StoreReadValidator<CollectionStoreData>) {
    const items$ = validator ? 
      rawData$.pipe(
        map((items) => {
          const valid: Identifiable<CollectionStoreData>[] = [];
          const invalid: Identifiable<CollectionStoreData>[] = [];
          for (const item of items) {
            (validator(item) ? valid : invalid).push(item);
          }
          if (invalid.length > 0) {
            errors.update(addError(new Error('invalid-data-found', { cause: invalid })));
          }
          return valid;
        }),
      ) :
      rawData$;
    return toSignal(items$, { initialValue: [] });
  }

  function addItem(item: CollectionStoreData) {
    addDoc(ref, omitProperty(item, STORE_ID_FIELD)).catch(err => errors.update(addError(err)));
  }
  function setItem(id: string, item: CollectionStoreData) {
    setDoc(doc(ref, id), omitProperty(item, STORE_ID_FIELD)).catch(err => errors.update(addError(err)));
  }
  function updateItem(id: string, changes: Partial<CollectionStoreData>) {
    updateDoc(doc(ref, id), omitProperty(changes, STORE_ID_FIELD)).catch(err => errors.update(addError(err)));
  }
  function deleteItem(id: string) {
    deleteDoc(doc(ref, id)).catch(err => errors.update(addError(err)));
  }

  return {
    isLoading: isLoading.asReadonly(),
    errors: errors.asReadonly(),
    getItems,
    addItem,
    setItem,
    updateItem,
    deleteItem
  };

}

const createFirebaseDocument = (firestore: Firestore) => (key: StoreDocumentKey): DocumentStore<DocumentStoreData> => {
  const config = FIREBASE_CONFIG.documents[key];
  const ref = doc(firestore, config.path());
  const isLoading = signal(true);
  const errors = signal<string[] | null>(null);
  const rawData$ = fromDocumentSnapshot(ref).pipe(
    tap({
      subscribe: () => isLoading.set(true),
      next: () => isLoading.set(false),
    }),
    // TEMPO starts: delete when testing completed
    tap({
      subscribe: () => console.log('[shareListener subscribe]'),
      unsubscribe: () => console.log('[shareListener unsubscribe]')
    }),
    // TEMPO ends
    catchError((err) => {
      errors.update(addError(err))
      isLoading.set(false);
      return EMPTY;
    }),
    shareReplayWithDelay(config)
  )

  function getItem(): Signal<DocumentStoreData | null>
  function getItem<U extends DocumentStoreData>(validator: StoreReadValidator<U>): Signal<U | null>
  function getItem(validator?: StoreReadValidator<DocumentStoreData>) {
    const item$ = rawData$.pipe(
      map(data => {
        if(data === null) {
          return null
        }
        if(!validator) {
          return data
        }
        if(validator(data)) {
          return data
        }
        errors.update(addError(new Error('invalid-data-found', { cause: data })));
        return null
      })
    )
    return toSignal(item$, { initialValue: null });
  }

  function setItem(data: DocumentStoreData) {
    setDoc(ref, data).catch(err => errors.update(addError(err)));
  }

  function updateItem(changes: Partial<DocumentStoreData>) {
    updateDoc(ref, changes).catch(err => errors.update(addError(err)));
  }

  function deleteItem() {
    deleteDoc(ref).catch(err => errors.update(addError(err)));
  }

  return {
    isLoading: isLoading.asReadonly(),
    errors: errors.asReadonly(),
    getItem,
    setItem,
    updateItem,
    deleteItem
  };
}

@Injectable({providedIn: 'root'})
export class FirebaseAdapter implements StoreAdapter {
  private readonly firestore = inject(FIRESTORE);

  collection = createFirebaseCollection(this.firestore)
  document = createFirebaseDocument(this.firestore)
}