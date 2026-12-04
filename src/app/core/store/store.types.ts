import type { Signal } from "@angular/core";
import type { STORE_CONFIG } from "./store.service";

export type StoreKey = typeof STORE_CONFIG['keys'][number]

export type RawData = Record<string, unknown>

export type Meta = {
  id: string;
  // ...
};

export type Metadata<T extends RawData> = {
  meta: Meta;
  data: T;
};

export type ValidatorGuard<T extends RawData> = (val: RawData) => val is T;

export const STORE_ERROR_CODES_MAP = {
  // data
  'not-found': { defaultMessage: 'The requested item was not found.' },
  'already-exists': { defaultMessage: 'This item already exists.' },
  'invalid-data': { defaultMessage: 'The data is invalid.' },
  'conflict': { defaultMessage: 'The item was changed elsewhere. Please reload and try again.' },
  // access
  'unauthenticated': { defaultMessage: 'You need to sign in to do this.' },
  'permission-denied': { defaultMessage: 'You do not have permission to do this.' },
  // infrastructure
  'quota-exceeded': { defaultMessage: 'Storage limit reached. Please try again later.' },
  'network': { defaultMessage: 'Network error. Please check your connection.' },
  'unsupported-operation': { defaultMessage: 'This operation is not supported.' },
  'unknown': { defaultMessage: 'Something went wrong. Please try again.' },
} as const satisfies Record<string, { defaultMessage: string }>;

export type StoreErrorCode = keyof typeof STORE_ERROR_CODES_MAP;

export type StoreOperation = 'read' | 'add' | 'set' | 'update' | 'delete';

export type StoreError = {
  id: string,
  code: StoreErrorCode;
  message: string;
  operation: StoreOperation;
  storeKey: StoreKey;       // collection/table name
  itemId?: string;        // absent for 'read' of a whole collection and for 'add'
  cause?: unknown;
};

export type StoreInterface<T extends RawData = RawData> = {
  readonly isLoading: Signal<boolean>;
  readonly errors: Signal<StoreError[]>;
  getItems: {
    /** Without validator: returns the raw, unvalidated items. */
    (): Signal<Metadata<RawData>[]>;
    /** With validator: returns the items narrowed to `T`. */
    (validator: ValidatorGuard<T>): Signal<Metadata<T>[]>;
  };
  getItem: {
    (id: string): Signal<Metadata<RawData> | null>;
    (id: string, validator: ValidatorGuard<T>): Signal<Metadata<T> | null>;
  };
  addItem: (item: T) => void;
  /** Upsert (create if missing, replace otherwise). */
  setItem: (id: string, item: T) => void;
  /**
   * Shallow merge: top-level keys in `changes` replace the stored ones;
   * nested objects are replaced, not merged.
   * Fails with 'not-found' if the id is missing.
   */
  updateItem: (id: string, changes: Partial<T>) => void;
  /** No-op if the id is missing. */
  deleteItem: (id: string) => void;
  /** If the UI needs to dismiss an error (e.g. by acknowledgement). */
  dismissError: (errorId: string) => void;
};
