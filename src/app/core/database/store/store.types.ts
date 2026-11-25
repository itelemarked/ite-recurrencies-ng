// core/database/store/store.types.ts
import type { Signal } from '@angular/core';

export type StoreData = object;

export type Identifiable<T extends StoreData> = T & { readonly _uid: string };

export interface DocumentStore<T extends object> {
  getItem: () => Signal<T | null>;
  isLoading: Signal<boolean>;
  errors: Signal<string[] | null>;
  setDoc: (data: T) => void;
  updateDoc: (changes: Partial<T>) => void;
  deleteDoc: () => void;
}

export interface CollectionStore<T extends StoreData> {
  getItems: () => Signal<Identifiable<T>[]>;
  isLoading: Signal<boolean>;
  errors: Signal<string[] | null>;
  addItem: (item: T) => void;
  setItem: (id: string, item: T) => void;
  updateItem: (id: string, changes: Partial<T>) => void;
  deleteItem: (id: string) => void;
}


