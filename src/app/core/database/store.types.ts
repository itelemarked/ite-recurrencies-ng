import { Signal } from "@angular/core";
import type { AppError } from "@core/app-error.types";

export type Identifiable<T> = T & { readonly id: string };

export interface StoreCollectionInterface<T> {
  items: Signal<T>,
  error: Signal<StoreError | null>,
  isLoading: Signal<boolean>
  addItem: (item: T) => void,
  setItem: (id: string, item: T) => void
  updateItem: (id: string, item: Partial<T>) => void
  deleteItem: (id: string) => void
}

export type DataValidator<T> = (val: unknown) => val is T


/** STORE ERRORS */

export type StoreErrorCode =
  // (R, C, U, D) Access to the data is denied by the backend rules. (permission-denied, unauthenticated)
  | 'PERMISSION_DENIED'
  // (R, C, U, D) Backend unreachable or timed out; one-shot calls may retry. (unavailable, deadline-exceeded)
  | 'UNAVAILABLE'
  // (R) Query rejected by the backend, e.g. missing index or bad operator; developer error. (invalid-argument, failed-precondition)
  | 'INVALID_QUERY'
  // (R, U, D) The requested entity does not exist, e.g. updating or deleting a removed item. (not-found)
  | 'NOT_FOUND'
  // (R, C, U) Data fails validation or conversion in your own validator or converter; no backend error. (none)
  | 'INVALID_DATA'
  // (R, C, U, D) Recognized backend error without a mapping yet; check the logger. (already-exists, aborted, resource-exhausted, cancelled, unknown, internal, data-loss, unimplemented, out-of-range)
  | 'UNMAPPED_STORE_ERROR'
  // (R, C, U, D) Not a backend error at all, e.g. a thrown string or a bug. (none)
  | 'UNKNOWN_STORE_ERROR';


export type StoreError = AppError<StoreErrorCode>