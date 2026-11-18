export interface AppError<TErrorCode> {
  readonly code: TErrorCode,
  readonly message: string, // and not typed AuthErrorMessage iot keep flexibility for custom messages. If you want default ones, use AUTH_ERROR_MAP[code]
  readonly cause?: unknown
}

