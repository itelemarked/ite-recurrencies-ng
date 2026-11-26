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

export type StoreReadValidator<T extends Record<string, unknown>> = (val: Record<string, unknown>) => val is T


// TODO: move these remarks to FIREBASE-ADAPTER instead of here?
/** 
 * @remarks
 * ROW DATA vs TYPE INFERRENCE
 * 
 * getItem() without validator will return rawData (of type DocumentStoreData). 
 * If a validator is passed as argument, the return type is inferred by the validator.
 * @example
 * const rawTodos = this.store.collection('todos').getItems() // type is CollectionStoreData
 * const todos = this.store.collection('todos').getItems(isTodo) // type is Todo
 *
 * @remarks
 * LIFE CYCLE OF LISTENERS (if bound to getItem())
 * 
 * If a listener is bound to the data (like firestore do with onSnapshot for example), this listener will subscribe when 'calling' getItem().
 * The place where getItem() is called is indeed very important. Prefer its call within a component injector context, so it will be destroyed in sync with the component
 * (if called in a provided in 'root' service injector context, it will never be destroyed!)
 * @example
 * // todo.service.ts (provided in root)
 * // provide getTodos as a function. It won't subscribe yet...
 * getTodos = () => this.store.collection('todos').getItem(isTodo) 
 * 
 * // todo-list.component.ts
 * // Here the call to the store getItem(). Listener subscribes here!
 * todos = this.todoService.getTodos() 
 * 
 */
export type DocumentStore<T extends DocumentStoreData> = {
  getItem: <U extends DocumentStoreData>(validator?: StoreReadValidator<U>) => Signal<U | null>;
  isLoading: Signal<boolean>;
  errors: Signal<string[] | null>;
  setItem: (data: T) => void;
  updateItem: (changes: Partial<T>) => void;
  deleteItem: () => void;
}


/** 
 * @see {@link DocumentStore} for remarks
 */
export type CollectionStore<T extends CollectionStoreData> = {
  getItems: <U extends Record<string, unknown>>(validator?: StoreReadValidator<U>) => Signal<Identifiable<U>[]>;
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
