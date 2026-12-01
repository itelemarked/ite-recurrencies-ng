import type { StoreKey } from "./store.types";



export type StoreOperation = 'read' | 'add' | 'set' | 'update' | 'delete';

export const STORE_ERROR_CODES = {
  /** ['read', 'add', 'set', 'update', 'delete'] - The current user is not allowed to perform this operation (security rules, missing role). */
  PERMISSION_DENIED: {
    defaultMessage: 'You are not allowed to perform this action.',
  },
  /** ['read', 'add', 'set', 'update', 'delete'] - The operation requires a signed-in user, but there is none (or the session has expired). */
  UNAUTHENTICATED: {
    defaultMessage: 'Please sign in to continue.',
  },
  /** ['update', 'delete'] - The target item does not exist. Typical for an update on a missing document. A missing document on read is not an error: it yields null. */
  NOT_FOUND: {
    defaultMessage: 'The item could not be found.',
  },
  /** ['add', 'set'] - The item to create already exists, and the backend refuses to overwrite it. */
  ALREADY_EXISTS: {
    defaultMessage: 'This item already exists.',
  },
  /** ['read', 'add', 'set', 'update', 'delete'] - The backend could not be reached in time (timeout, backend down). Usually transient, so retrying may succeed. */
  UNAVAILABLE: {
    defaultMessage: 'The service is currently unavailable. Please try again later.',
  },
  /** ['read', 'add', 'set', 'update', 'delete'] - The backend refused the operation because a usage quota or rate limit was exceeded. */
  QUOTA_EXCEEDED: {
    defaultMessage: 'Too many requests. Please try again later.',
  },
  /** ['read', 'add', 'set', 'update', 'delete'] - The backend returned an error that the adapter has no mapping for. The raw backend details (e.g. the Firestore error code) are in `cause`. */
  UNMAPPED_ERROR: {
    defaultMessage: 'Something went wrong with the backend... Please try again.',
  },
  /** ['read'] - The data was read successfully, but failed the feature's validator (e.g. isTodo). The invalid items are left out and put in `cause`. */
  INVALID_DATA: {
    defaultMessage: 'Some of the retrieved data was invalid, only the valid items are currently shown.',
  },
  /** ['read', 'add', 'set', 'update', 'delete'] - The error did not come from the backend (e.g. a bug or a plain `Error` thrown in the adapter or store code). The original error is in `cause`. */
  UNKNOWN_ERROR: {
    defaultMessage: 'Something unknown went wrong... Please try again.',
  },
} as const

export type StoreErrorCode = keyof typeof STORE_ERROR_CODES;

export type StoreError<TCause = unknown> = {
  id: string;
  code: StoreErrorCode;
  operation: StoreOperation;
  storeKey: StoreKey;
  message: string;
  cause?: TCause;
}

type CreateStoreErrorInput<TCause> =
  Omit<StoreError<TCause>, 'id' | 'message'> & { message?: string }

export function createStoreError<TCause = undefined>(
  input: CreateStoreErrorInput<TCause>
): StoreError<TCause> {
  const { defaultMessage } = STORE_ERROR_CODES[input.code]
  return {
    ...input,
    id: crypto.randomUUID(),
    message: input.message ?? defaultMessage,
  }
}
