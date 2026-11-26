// core/database/store/firebase-adapter/firebase.adapter.ts
import { inject, Injectable, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { EMPTY, ReplaySubject } from 'rxjs';
import { catchError, share, tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import {addDoc, collection, deleteDoc, doc, setDoc, updateDoc, onSnapshot, FirestoreError} from 'firebase/firestore';
import { omitProperty } from '@shared/utils/objects';
import { STORE_ID_FIELD         } from '../store.types';
import { FIREBASE_CONFIG  } from './firebase.config';
import { FIRESTORE } from './firebase.init';
import type {CollectionStore, CollectionStoreData, DocumentStore, DocumentStoreData, Identifiable, StoreAdapter, StoreCollectionKey, StoreDocumentKey} from '../store.types';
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
  const items$ = fromCollectionSnapshot(ref).pipe(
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

  return {
    isLoading: isLoading.asReadonly(),
    errors: errors.asReadonly(),
    getItems: () => toSignal(items$, { initialValue: [] }),
    addItem: (item) => {
      addDoc(ref, omitProperty(item, STORE_ID_FIELD)).catch(err => errors.update(addError(err)));
    },
    setItem: (id, item) => {
      setDoc(doc(ref, id), omitProperty(item, STORE_ID_FIELD)).catch(err => errors.update(addError(err)));
    },
    updateItem: (id, changes) => {
      updateDoc(doc(ref, id), omitProperty(changes, STORE_ID_FIELD)).catch(err => errors.update(addError(err)));
    },
    deleteItem: (id) => {
      deleteDoc(doc(ref, id)).catch(err => errors.update(addError(err)));
    },
  };

}

const createFirebaseDocument = (firestore: Firestore) => (key: StoreDocumentKey): DocumentStore<DocumentStoreData> => {
  const config = FIREBASE_CONFIG.documents[key];
  const ref = doc(firestore, config.path());
  const isLoading = signal(true);
  const errors = signal<string[] | null>(null);
  const item$ = fromDocumentSnapshot(ref).pipe(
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
  return {
    getItem: () => toSignal(item$, { initialValue: null }),
    isLoading: isLoading.asReadonly(),
    errors: errors.asReadonly(),
    setDoc: (data) => {
      setDoc(ref, data).catch(err => errors.update(addError(err)));
    },
    updateDoc: (changes) => {
      updateDoc(ref, changes).catch(err => errors.update(addError(err)));
    },
    deleteDoc: () => {
      deleteDoc(ref).catch(err => errors.update(addError(err)));
    },
  };
}

@Injectable({providedIn: 'root'})
export class FirebaseAdapter implements StoreAdapter {
  private readonly firestore = inject(FIRESTORE);

  collection = createFirebaseCollection(this.firestore)
  document = createFirebaseDocument(this.firestore)
}