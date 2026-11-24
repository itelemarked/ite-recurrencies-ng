import type { Signal } from "@angular/core"

export interface AppError<TErrorCode> {
  readonly code: TErrorCode,
  readonly message: string, // and not typed AuthErrorMessage iot keep flexibility for custom messages. If you want default ones, use AUTH_ERROR_MAP[code]
  readonly cause?: unknown
}


/** AUTH */

export const AUTH_ERROR_MAP = {
  INVALID_EMAIL: 'Enter a valid email address.', // (Sign-in, Sign-up)
  INVALID_CREDENTIALS: 'Email or password is incorrect. Check them and try again.', // (Sign-in)
  EMAIL_ALREADY_IN_USE: 'An account with this email address already exists. Try signing in instead.', // (Sign-up)
  WEAK_PASSWORD: 'The password must be at least 6 characters long.', // (Sign-up)
  TOO_MANY_REQUESTS: 'Too many attempts. Wait a few minutes and try again.', // (Sign-in, Sign-up)
  NETWORK_ERROR: "Can't reach the server. Check your connection and try again.", // (Sign-in, Sign-up, Sign-out)
  OPERATION_NOT_ALLOWED: 'Signing in with email and password is currently unavailable.', // (Sign-in, Sign-up) Developer error: the sign-in method is disabled in the backend configuration.
  UNMAPPED_AUTH_ERROR: 'Something went wrong. Please try again later.', // (Sign-in, Sign-up, Sign-out) Backend error without a mapping yet: check the logger and promote the code if it recurs.
  UNKNOWN_AUTH_ERROR: 'Something went wrong. Please try again later.', // (Sign-in, Sign-up, Sign-out) Not a backend error at all, e.g. a thrown string or a bug: check the logger.
} as const satisfies Record<string, string>

export type AuthErrorCode = keyof typeof AUTH_ERROR_MAP;

export type AuthError = AppError<AuthErrorCode>

export interface AuthUser {
  uid: string,
  email: string
}

export interface AuthAdapter {
  readonly user: Signal<AuthUser | null>, // HERE USER IS A SIGNAL ITSELF. BECAUSE AUTH.USER MUST BE LISTENED DURING THE WHOLE APP LIFECYCLE
  readonly isLoading: Signal<boolean>,
  readonly error: Signal<AuthError | null>,
  login: (email: string, password: string) => void,
  signup: (email: string, password: string) => void,
  logout: () => void
} 



/** STORE */

export const STORE_ERROR_MAP = {
  PERMISSION_DENIED: "You don't have access to this data. Try signing in again.", // (R, W) The user is not allowed to access this data.
  NETWORK_ERROR: "Can't reach the server. Check your connection and try again.", // (R, W) Backend unreachable, down or timed out. Retrying later may work.
  TOO_MANY_REQUESTS: 'Too many requests. Wait a few minutes and try again.', // (R, W) Rate limit or quota reached on the backend.
  NOT_FOUND: 'This item no longer exists. It may have been deleted.', // (W: update) The target entity does not exist. Delete is idempotent and never reports it.
  INVALID_DATA: 'Some data could not be read because it has an unexpected format.', // (R) An optional validator was provided and the data does not satisfy it. No backend error involved.
  UNMAPPED_STORE_ERROR: 'Something went wrong. Please try again later.', // (R, W) Backend error without a mapping yet: check the logger and promote the code if it recurs.
  UNKNOWN_STORE_ERROR: 'Something went wrong. Please try again later.', // (R, W) Not a backend error at all, e.g. a thrown string or a bug: check the logger.
} as const satisfies Record<string, string>

export type StoreErrorCode = keyof typeof STORE_ERROR_MAP

export type StoreError = AppError<StoreErrorCode>


export interface StoreConfig {
  documentKeys: readonly string[],
  collectionKeys: readonly string[]
}

const STORE_CONFIG = {
  documentKeys: ['settings'],
  collectionKeys: ['recurrencies']
} as const satisfies StoreConfig

export type DocumentKey = (typeof STORE_CONFIG)['documentKeys'][number]
export type CollectionKey = (typeof STORE_CONFIG)['collectionKeys'][number]

export type Identifiable<T> = T & { readonly id: string }

export type DocumentData = Record<string, unknown>
export type CollectionData = Record<string, unknown> & {id?: never}

export type DocumentDataValidator<T extends DocumentData> = (val: unknown) => val is T
export type CollectionDataValidator<T extends CollectionData> = (val: unknown) => val is T


export interface DocumentStore<T extends DocumentData> {
  validatorFn?: DocumentDataValidator<T>,
  getItem: () => Signal<T | null>, // here contrary to auth, getDocument: () => Signal. When a component using it is destroyed, the listeners must stop as well!
  getIsLoading: () => Signal<boolean>,
  getErrors: () => Signal<StoreError[] | null>, // the errors is a list of read or write errors.
  setDoc: (data: T) => void,
  updateDoc: (changes: Partial<T>) => void,
  deleteDoc: () => void
}

export interface CollectionStore<T extends CollectionData> {
  validatorFn?: CollectionDataValidator<T>,
  getItems: () => Signal<Identifiable<T>[]>,
  getIsLoading: () => Signal<boolean>,
  getErrors: () => Signal<StoreError[] | null>, // the errors is a list of read or write errors.
  addItem: (item: T) => void,
  setItem: (id: string, item: T) => void,
  updateItem: (id: string, changes: Partial<T>) => void,
  deleteItem: (id: string) => void
}


export interface StoreAdapter {
  // private auth: AuthAdapter      // may use any AuthAdapter for the store path.
  createDocumentList: (config: StoreConfig) => Record<DocumentKey, DocumentStore<DocumentData>>,
  createCollectionList: (config: StoreConfig) => Record<CollectionKey, CollectionStore<CollectionData>>,
}


// this is the entry point!
export interface StoreService {
  // private adapter: StoreAdapter       // Firebase, Mock, Supabase, or whatever --> flexible store strategy
  document: (key: DocumentKey) => DocumentStore<DocumentData>,    // implementation: this.adapter.createDocumentList(STORE_CONFIG)
  collection: (key: CollectionKey) => CollectionStore<CollectionData>,
}


/** Example of use, to create feature services */
// class RecurrencyService implements CollectionStore<Recurrency>
// (...)
// store = inject(StoreService)
// validatorFn = (val: unknown): val is Recurrency => // validate data here. if not valid, it will return a INVALID_DATA error
// getItems = this.store.collection('recurrencies').getItems
// (...)

/** in component */
// recurrency-list.ts
// in the template:
// @for(let recurrency of recurrencies()) {
//   (...)
// }
// in component body
// recurrencyService = inject(RecurrencyService)
// recurrencies = this.recurrencyService.getItems()  // here the 'firebase onSnapshot' listener is activated, and will be destroyed at the end of the component life cylce
