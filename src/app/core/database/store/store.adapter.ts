import type { StoreCollectionKey, StoreDocumentKey } from './store.config';
import type { CollectionStore, DocumentStore, StoreData } from './store.types';

/**
 * Contract for every backend (Firebase, mock, localStorage, ...).
 * Abstract class used only as a DI key: it holds no behavior.
 * Adapters `implements` it and are provided in app.config.ts:
 * { provide: StoreAdapter, useClass: FirebaseAdapter }
 */
export abstract class StoreAdapter {
  /** Called in an injection context. Resolves the key to its own backend location. */
  abstract collection(key: StoreCollectionKey): CollectionStore<StoreData>;
  abstract document(key: StoreDocumentKey): DocumentStore<StoreData>;
}