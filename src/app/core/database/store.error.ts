import { appErrorFactory } from "@core/app-error.utils"
import type { AppError, ErrorMap } from "@core/app-error.types"

export const STORE_ERROR_MAP = {
  PERMISSION_DENIED: "You don't have access to this data. Try signing in again.", // (R, W) The user is not allowed to access this data.
  NETWORK_ERROR: "Can't reach the server. Check your connection and try again.", // (R, W) Backend unreachable, down or timed out. Retrying later may work.
  TOO_MANY_REQUESTS: 'Too many requests. Wait a few minutes and try again.', // (R, W) Rate limit or quota reached on the backend.
  NOT_FOUND: 'This item no longer exists. It may have been deleted.', // (W: update) The target entity does not exist. Delete is idempotent and never reports it.
  INVALID_DATA: 'Some data could not be read because it has an unexpected format.', // (R) An optional validator was provided and the data does not satisfy it. No backend error involved.
  UNMAPPED_STORE_ERROR: 'Something went wrong. Please try again later.', // (R, W) Backend error without a mapping yet: check the logger and promote the code if it recurs.
  UNKNOWN_STORE_ERROR: 'Something went wrong. Please try again later.', // (R, W) Not a backend error at all, e.g. a thrown string or a bug: check the logger.
} as const satisfies ErrorMap<string>

export type StoreErrorCode = keyof typeof STORE_ERROR_MAP

export type StoreError = AppError<StoreErrorCode>

export const toStoreError = appErrorFactory(STORE_ERROR_MAP)
