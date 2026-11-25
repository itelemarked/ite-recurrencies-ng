// core/database/store/firebase-adapter/firebase.adapter.ts
import { inject, Injectable, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { EMPTY, ReplaySubject } from 'rxjs';
import { catchError, share, tap } from 'rxjs/operators';
import {
  addDoc,
  collection as fsCollection,
  deleteDoc,
  doc as fsDoc,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { FIREBASE_CONFIG  } from './firebase.config';
import { fromDocumentSnapshot, fromCollectionSnapshot } from './firebase.utils';
import { FIRESTORE } from './firebase.init';
import type {FirebaseStoreConfig} from './firebase.config';
import type { Observable } from 'rxjs';
import type { DocumentData, FirestoreError } from 'firebase/firestore';
import type { StoreCollectionKey, StoreDocumentKey } from '../store.config';
import type { CollectionStore, DocumentStore, StoreData } from '../store.types';
import type { StoreAdapter } from '../store.adapter';

/** Per-store state, shared by every consumer of the same listener. */
function createState() {
  const isLoading = signal(true);
  const errors = signal<string[] | null>(null);
  const pushError = (e: unknown): void => {
    const code = (e as FirestoreError)?.code ?? 'unknown';
    errors.update((current) => [...(current ?? []), code]);
  };
  return { isLoading, errors, pushError };
}

type State = ReturnType<typeof createState>;

/** One shared Firestore listener per store, closed according to the config. */
function shareListener<T>(source$: Observable<T>, config: FirebaseStoreConfig, state: State): Observable<T> {
  return source$.pipe(
    tap({
      subscribe: () => state.isLoading.set(true),
      next: () => state.isLoading.set(false),
    }),
    catchError((error) => {
      state.pushError(error);
      state.isLoading.set(false);
      return EMPTY;
    }),
    share({
      connector: () => new ReplaySubject(1),
      resetOnError: true,
      resetOnComplete: true,
      resetOnRefCountZero: config.resetOnRefCountZero,
    }),
  );
}

/** Collection writes never store the id field owned by the store. */
function withoutUid(data: object): DocumentData {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { _uid, ...body } = data as { _uid?: unknown };
  return body;
}

@Injectable()
export class FirebaseAdapter implements StoreAdapter {
  private readonly firestore = inject(FIRESTORE);

  /** Called in an injection context, once per key (Store caches the result). */
  collection(key: StoreCollectionKey): CollectionStore<StoreData> {
    const config = FIREBASE_CONFIG.collections[key];
    const ref = fsCollection(this.firestore, config.path());
    const state = createState();
    const items$ = shareListener(fromCollectionSnapshot(ref), config, state);

    return {
      getItems: () => toSignal(items$, { initialValue: [] }),
      isLoading: state.isLoading.asReadonly(),
      errors: state.errors.asReadonly(),
      addItem: (item) => {
        addDoc(ref, withoutUid(item)).catch(state.pushError);
      },
      setItem: (id, item) => {
        setDoc(fsDoc(ref, id), withoutUid(item)).catch(state.pushError);
      },
      updateItem: (id, changes) => {
        updateDoc(fsDoc(ref, id), withoutUid(changes)).catch(state.pushError);
      },
      deleteItem: (id) => {
        deleteDoc(fsDoc(ref, id)).catch(state.pushError);
      },
    };
  }

  /** Called in an injection context, once per key (Store caches the result). */
  document(key: StoreDocumentKey): DocumentStore<StoreData> {
    const config = FIREBASE_CONFIG.documents[key];
    const ref = fsDoc(this.firestore, config.path());
    const state = createState();
    const item$ = shareListener(fromDocumentSnapshot(ref), config, state);

    return {
      getItem: () => toSignal(item$, { initialValue: null }),
      isLoading: state.isLoading.asReadonly(),
      errors: state.errors.asReadonly(),
      setDoc: (data) => {
        setDoc(ref, data).catch(state.pushError);
      },
      updateDoc: (changes) => {
        updateDoc(ref, changes).catch(state.pushError);
      },
      deleteDoc: () => {
        deleteDoc(ref).catch(state.pushError);
      },
    };
  }
}