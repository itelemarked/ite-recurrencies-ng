// core/database/store/store.types.ts
import type { Signal } from '@angular/core';
import type { STORE_KEY_TYPE_MAP } from './store.service';
import type { StoreError } from './store.errors';

export type StoreKind = 'collection' | 'document';

export type StoreKey = keyof typeof STORE_KEY_TYPE_MAP;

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
  getItem: <U extends DocumentStoreData = DocumentStoreData>(validator?: StoreReadValidator<U>) => Signal<U | null>;
  isLoading: Signal<boolean>;
  errors: Signal<StoreError[]>;
  setItem: (data: T) => void;
  updateItem: (changes: Partial<T>) => void;
  deleteItem: () => void;
  hasError: () => boolean;
  deleteError: (errorId: string) => void;
}


/** 
 * @see {@link DocumentStore} for remarks
 */
export type CollectionStore<T extends CollectionStoreData> = {
  getItems: <U extends CollectionStoreData = CollectionStoreData>(validator?: StoreReadValidator<U>) => Signal<Identifiable<U>[]>;
  isLoading: Signal<boolean>;
  errors: Signal<StoreError[]>;
  addItem: (item: T) => void;
  setItem: (id: string, item: T) => void;
  updateItem: (id: string, changes: Partial<T>) => void;
  deleteItem: (id: string) => void;
  hasError: () => boolean;
  deleteError: (errorId: string) => void;
}

export type StoreAdapter = {
  readonly document: (key: StoreDocumentKey) => DocumentStore<DocumentStoreData>;
  readonly collection: (key: StoreCollectionKey) => CollectionStore<CollectionStoreData>;
}













// export type StoreOperation = 'read' | 'add' | 'set' | 'update' | 'delete';

// // export type StoreErrorCode =
// //   /** [read / add / set / update / delete] The current user is not allowed to perform this operation (security rules, missing role). */
// //   | 'PERMISSION_DENIED'
// //   /** [read / add / set / update / delete] The operation requires a signed-in user, but there is none (or the session has expired). */
// //   | 'UNAUTHENTICATED'
// //   /** [update / delete] The target item does not exist. Typical for an update on a missing document. A missing document on read is not an error: it yields null. */
// //   | 'NOT_FOUND'
// //   /** [add / set] The item to create already exists, and the backend refuses to overwrite it. */
// //   | 'ALREADY_EXISTS'
// //   /** [read / add / set / update / delete] The backend could not be reached in time (timeout, backend down). Usually transient, so retrying may succeed. */
// //   | 'UNAVAILABLE'
// //   /** [read / add / set / update / delete] The backend refused the operation because a usage quota or rate limit was exceeded. */
// //   | 'QUOTA_EXCEEDED'
// //   /** [read / add / set / update / delete] The backend returned an error that the adapter has no mapping for. The raw backend details (e.g. the Firestore error code) are in `cause`. */
// //   | 'UNMAPPED_ERROR'
// //   /** [read] The data was read successfully, but failed the feature's validator (e.g. isTodo). The invalid items are left out and put in `cause`. */
// //   | 'INVALID_DATA'
// //   /** [read / add / set / update / delete] The error did not come from the backend (e.g. a bug or a plain `Error` thrown in the adapter or store code). The original error is in `cause`. */
// //   | 'UNKNOWN_ERROR';

// export type StoreError = 
// {
//   /** The current user is not allowed to perform this operation (security rules, missing role). */
//   code: 'PERMISSION_DENIED',
//   id: string,
//   operation: StoreOperation,
//   message: 'You are not allowed to perform this action.',
//   cause?: unknown
// }
// | {
//   /** The operation requires a signed-in user, but there is none (or the session has expired). */
//   code: 'UNAUTHENTICATED',
//   id: string,
//   operation: StoreOperation,
//   message: 'Please sign in to continue.',
//   cause?: unknown
// }
// | {
//   /** The target item does not exist. Typical for an update on a missing document. A missing document on read is not an error: it yields null. */
//   code: 'NOT_FOUND',
//   id: string,
//   operation: 'update' | 'delete',
//   message: 'The item could not be found.',
//   cause?: unknown
// }
// | {
//   /** The item to create already exists, and the backend refuses to overwrite it. */
//   code: 'ALREADY_EXISTS',
//   id: string,
//   operation: 'add' | 'set',
//   message: 'This item already exists.',
//   cause?: unknown
// }
// | {
//   /** The backend could not be reached in time (timeout, backend down). Usually transient, so retrying may succeed. */
//   code: 'UNAVAILABLE',
//   id: string,
//   operation: StoreOperation,
//   message: 'The service is currently unavailable. Please try again later.',
//   cause?: unknown
// }
// | {
//   /** The backend returned an error that the adapter has no mapping for. The raw backend details (e.g. the Firestore error code) are in `cause`. */
//   code: 'QUOTA_EXCEEDED',
//   id: string,
//   operation: StoreOperation,
//   message: 'Too many requests. Please try again later.',
//   cause?: unknown
// }
// | {
//   /** The backend returned an error that the adapter has no mapping for. The raw backend details (e.g. the Firestore error code) are in `cause`. */
//   code: 'UNMAPPED_ERROR',
//   id: string,
//   operation: StoreOperation,
//   message: 'Something went wrong with the backend... Please try again.',
//   cause?: unknown
// }
// | {
//   /** The data was read successfully, but failed the feature's validator (e.g. isTodo). The invalid items are left out and put in `cause`. */
//   code: 'INVALID_DATA',
//   id: string,
//   operation: 'read',
//   message: 'Some of the retreived data was invalid, only the valid items are currently shown.',
//   cause: Record<string, unknown> & { invalidItems: Record<string, unknown>[] }
// }
// | {
//   /** The error did not come from the backend (e.g. a bug or a plain `Error` thrown in the adapter or store code). The original error is in `cause`. */
//   code: 'UNKNOWN_ERROR',
//   id: string,
//   operation: StoreOperation,
//   message: 'Something unnknown went wrong... Please try again.',
//   cause?: unknown
// }

// export type StoreErrorCode = StoreError['code']

// export type RespectiveStoreOperation<Code extends StoreErrorCode> = Extract<
//   StoreError,
//   { code: Code }
// >['operation'];

// export type RespectiveStoreMessage<Code extends StoreErrorCode> = Extract<
//   StoreError,
//   { code: Code }
// >['message'];

// export type RespectiveStoreCause<Code extends StoreErrorCode> = Extract<
//   StoreError,
//   { code: Code }
// >['cause'] extends infer Cause
//   ? undefined extends Cause
//     ? [cause?: Cause]
//     : [cause: Cause]
//   : never;

// export function toStoreError<Code extends StoreErrorCode>(
//   code: Code,
//   operation: RespectiveStoreOperation<Code>,
//   message: RespectiveStoreMessage<Code>,
//   ...[cause]: RespectiveStoreCause<Code>
// ) {
//   const id = crypto.randomUUID();
//   // ...
// }

// toStoreError('INVALID_DATA', 'read', 'Some of the retreived data was invalid, only the valid items are currently shown.', {invalidItems: []})


