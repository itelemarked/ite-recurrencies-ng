// core/database/store/store.service.ts
import { Injectable, inject } from '@angular/core';
import { StoreAdapter } from './store.adapter';
import type { StoreCollectionKey, StoreDocumentKey } from './store.config';
import type { StoreData, CollectionStore, DocumentStore } from './store.types';

@Injectable({ providedIn: 'root' })
export class Store {
  private readonly adapter = inject(StoreAdapter);

  private readonly collections = new Map<StoreCollectionKey, CollectionStore<StoreData>>();
  private readonly documents = new Map<StoreDocumentKey, DocumentStore<StoreData>>();

  /** Call in an injection context (constructor or field initializer). */
  collection(key: StoreCollectionKey): CollectionStore<StoreData> {
    let store = this.collections.get(key);
    if (!store) {
      store = this.adapter.collection(key);
      this.collections.set(key, store);
    }
    return store;
  }

  /** Call in an injection context (constructor or field initializer). */
  document(key: StoreDocumentKey): DocumentStore<StoreData> {
    let store = this.documents.get(key);
    if (!store) {
      store = this.adapter.document(key);
      this.documents.set(key, store);
    }
    return store;
  }
}