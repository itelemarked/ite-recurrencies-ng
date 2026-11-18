
import type { Signal } from "@angular/core"
import type { AuthError } from "./auth.error"

export interface AuthUser {
  uid: string,
  email: string
}

export interface AuthAdapterInterface {
  readonly user: Signal<AuthUser | null>,
  readonly isLoading: Signal<boolean>,
  readonly error: Signal<AuthError | null>,
  login: (email: string, password: string) => void,
  signup: (email: string, password: string) => void,
  logout: () => void
} 
