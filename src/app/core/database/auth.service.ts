import { inject, Injectable } from "@angular/core"


import { FirebaseAuthAdapter } from "./firebase-adapter/firebase-auth.adapter";
import { type AuthAdapterInterface } from "./auth.types";


@Injectable({providedIn: 'root'})
export class AuthService implements AuthAdapterInterface {
  private adapter: AuthAdapterInterface = inject(FirebaseAuthAdapter)

  readonly user = this.adapter.user
  readonly isLoading = this.adapter.isLoading
  readonly error = this.adapter.error
  login = this.adapter.login
  signup = this.adapter.signup
  logout = this.adapter.logout
}
