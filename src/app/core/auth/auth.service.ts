// core/auth/auth.service.ts
import { Injectable } from "@angular/core"
import { createFirebaseAuthAdapter } from "./firebase-adapters/firebase-auth.adapter"
import type { AuthInterface } from "./auth.types"

@Injectable({providedIn: 'root'})
export class AuthService implements AuthInterface {
  private adapter = createFirebaseAuthAdapter()
  readonly isLoading = this.adapter.isLoading
  readonly error = this.adapter.error
  readonly user = this.adapter.user
  login = this.adapter.login
  signup = this.adapter.signup
  logout = this.adapter.logout
  clearError = this.adapter.clearError
}

