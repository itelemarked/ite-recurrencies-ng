import { inject, Injectable } from "@angular/core"
import { AuthService } from "@core/auth/auth.service"
import { FIREBASE_STORE } from "@core/backends/firebase/firebase.config"
import { createFirebaseStoreAdapter } from "./firebase-adapter/firebase-store.adapter"
import type { StoreInterface, StoreKey } from "./store.types"



export const STORE_CONFIG = {
  keys: ['todos', 'modes', 'some-path']
} as const


@Injectable({providedIn: 'root'})
export class StoreService {
  private auth = inject(AuthService)
  private firestore = inject(FIREBASE_STORE)

  private stores: Record<StoreKey, StoreInterface> = {
    'todos': createFirebaseStoreAdapter('todos', this.firestore, this.auth),
    'modes': createFirebaseStoreAdapter('modes', this.firestore, this.auth),
    'some-path': createFirebaseStoreAdapter('some-path', this.firestore, this.auth),
  }

  collection(storeKey: StoreKey): StoreInterface {
    return this.stores[storeKey]
  }
}