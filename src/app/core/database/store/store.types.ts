// core/database/store/store.types.ts
import type { Signal } from '@angular/core';
import type { STORE_KEY_TYPE_MAP } from './store.service';

export type StoreKind = 'collection' | 'document';

type StoreKey = keyof typeof STORE_KEY_TYPE_MAP;

export type StoreCollectionKey = {
  [K in StoreKey]: (typeof STORE_KEY_TYPE_MAP)[K] extends 'collection' ? K : never;
}[keyof typeof STORE_KEY_TYPE_MAP];

export type StoreDocumentKey = {
  [K in StoreKey]: (typeof STORE_KEY_TYPE_MAP)[K] extends 'document' ? K : never;
}[StoreKey];

// TEMPO: store in a .const file?
export const STORE_ID_FIELD = '_uid';

export type DocumentStoreData = Record<string, unknown>
export type CollectionStoreData = Record<string, unknown> & { [STORE_ID_FIELD]?: never }

export type Identifiable<T extends CollectionStoreData> = Omit<T, typeof STORE_ID_FIELD> & {
  readonly [STORE_ID_FIELD]: string
}

export type DocumentStore<T extends DocumentStoreData> = {
  getItem: () => Signal<T | null>;
  isLoading: Signal<boolean>;
  errors: Signal<string[] | null>;
  setDoc: (data: T) => void;
  updateDoc: (changes: Partial<T>) => void;
  deleteDoc: () => void;
}

export type CollectionStore<T extends CollectionStoreData> = {
  getItems: () => Signal<Identifiable<T>[]>;
  isLoading: Signal<boolean>;
  errors: Signal<string[] | null>;
  addItem: (item: T) => void;
  setItem: (id: string, item: T) => void;
  updateItem: (id: string, changes: Partial<T>) => void;
  deleteItem: (id: string) => void;
}

export type StoreAdapter = {
  readonly document: (key: StoreDocumentKey) => DocumentStore<DocumentStoreData>;
  readonly collection: (key: StoreCollectionKey) => CollectionStore<CollectionStoreData>;
}
