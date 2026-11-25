import { timer  } from "rxjs";
import type {Observable} from "rxjs";
import type { StoreCollectionKey, StoreDocumentKey } from "../store.config";

export interface FirebaseStoreConfig {
  /** Resolved once at store creation, inside the injection context (may call inject()). */
  readonly path: () => string;
  /**  How long a listener should live, after the last consumer's context is destroyed.
   * false = never close, true = close immediately, () => timer(ms) = close after the delay */
  readonly resetOnRefCountZero: boolean | (() => Observable<unknown>);
}

interface FirebaseConfig {
  readonly collections: Record<StoreCollectionKey, FirebaseStoreConfig>;
  readonly documents: Record<StoreDocumentKey, FirebaseStoreConfig>;
}


const DEFAULT_LISTENER_GRACE_PERIOD_MS = 5000;

export const FIREBASE_CONFIG: FirebaseConfig = {
  collections: {
    'todos': { 
      path: () => 'todos',
      resetOnRefCountZero: () => timer(DEFAULT_LISTENER_GRACE_PERIOD_MS)
    },
  },
  documents: {
    'modes': { 
      path: () => 'global_modes/GLOBAL_MODE', 
      resetOnRefCountZero: false
    },
  },
} 



// export const FIREBASE_CONFIG: FirebaseConfig = {
//   collections: {
//     'todos': { 
//       path: () => 'todos' 
//     },
//   },
//   documents: {
//     'modes': { 
//       path: () => 'global_modes/GLOBAL_MODE', 
//       listenerGracePeriod: Infinity 
//     },
//   },
// } 

