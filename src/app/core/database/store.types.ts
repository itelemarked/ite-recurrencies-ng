import type { Signal } from "@angular/core"
import type { StoreError } from "./store.error"

export const STORE_PATH_KEYS = {
  documents: [
    'settings',
    // ...
  ],
  collections: [
    'recurrencies',
    // ...
  ],
} as const satisfies { documents: readonly string[], collections: readonly string[] }

export type DocumentPathKey = (typeof STORE_PATH_KEYS)['documents'][number]
export type CollectionPathKey = (typeof STORE_PATH_KEYS)['collections'][number]


export type Identifiable<T> = T & { readonly id: string }

export type DataValidator<T> = (val: unknown) => val is T

export interface StoreCollectionInterface<T extends object & { id?: never }> {
  /** Each item carries its Firestore doc id. Empty while logged out or while the user changes. */
  readonly items: Signal<readonly Identifiable<T>[]>,
  /** True while auth is resolving, the user changes, or the first snapshot has not arrived yet. */
  readonly isLoading: Signal<boolean>,
  /** Listener failures and invalid documents. Cleared by the next successful snapshot or a user change. */
  readonly readError: Signal<StoreError | null>,
  /** Rejected writes only. Reset at the start of each write call. */
  readonly writeError: Signal<StoreError | null>,
  addItem: (item: T) => void,
  setItem: (id: string, item: T) => void,
  updateItem: (id: string, changes: Partial<T>) => void,
  deleteItem: (id: string) => void
}

export interface StoreDocumentInterface<T extends object> {
  /** Null while logged out, while loading, or when the document does not exist. */
  readonly item: Signal<T | null>,
  readonly isLoading: Signal<boolean>,
  readonly readError: Signal<StoreError | null>,
  readonly writeError: Signal<StoreError | null>,
  setDoc: (data: T) => void,
  updateDoc: (changes: Partial<T>) => void,
  deleteDoc: () => void
}

export type StoreDocumentFactory = <T extends object>(
  key: DocumentPathKey,
  validator?: DataValidator<T>
) => StoreDocumentInterface<T>

export type StoreCollectionFactory = <T extends object & { id?: never }>(
  key: CollectionPathKey,
  validator?: DataValidator<T>
) => StoreCollectionInterface<T>

export interface StoreAdapterInterface {
  collection: StoreCollectionFactory,
  document: StoreDocumentFactory
}
