// core/database/store/store.service.ts
import { Injectable, inject } from '@angular/core';
import { FirebaseAdapter } from './firebase-adapter/firebase.adapter';
import type { CollectionStore, DocumentStore, StoreKind, StoreCollectionKey, StoreDocumentKey, CollectionStoreData, DocumentStoreData, StoreAdapter } from './store.types';




/**
 * Entry point for the 'keys' of the store.
 * Each 'key' must be linked to a store kind.
 */
export const STORE_KEY_TYPE_MAP = {
  todos: 'collection',
  modes: 'document',
} as const satisfies Record<string, StoreKind>;


/**
 * StoreService caches the stores which has been called by key for the app, as singleton (like services)
 * So calling this.storeService.collection('some-key') is like calling a SomeKeyService
 */
@Injectable({ providedIn: 'root' })
export class StoreService implements StoreAdapter {
  private readonly adapter = inject(FirebaseAdapter);

  /** Called (in an injection context) once per key (StoreService caches the result here). */
  private readonly documents = new Map<StoreDocumentKey, DocumentStore<DocumentStoreData>>();
  private readonly collections = new Map<StoreCollectionKey, CollectionStore<CollectionStoreData>>();

  document(key: StoreDocumentKey): DocumentStore<DocumentStoreData> {
    let store = this.documents.get(key);
    if (!store) {
      store = this.adapter.document(key);
      this.documents.set(key, store);
    }
    return store;
  }

  collection(key: StoreCollectionKey): CollectionStore<CollectionStoreData> {
    let store = this.collections.get(key);
    if (!store) {
      store = this.adapter.collection(key);
      this.collections.set(key, store);
    }
    return store;
  }
}