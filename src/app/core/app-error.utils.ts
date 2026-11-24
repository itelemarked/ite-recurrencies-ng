import type { AppError, ErrorMap } from "./app-error.types"

export function appErrorFactory<TCode extends string>(errorMap: ErrorMap<TCode>) {
  return (code: TCode, cause?: unknown): AppError<TCode> => ({
    code,
    message: errorMap[code],
    cause,
  })
}