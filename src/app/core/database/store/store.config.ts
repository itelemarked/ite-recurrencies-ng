/** Single source of truth of store keys and their kind. Backend-free: no paths, models or validators. */


type StoreKind = 'collection' | 'document';

const STORE_KEY_TYPE_MAP = {
  todos: 'collection',
  modes: 'document',
} as const satisfies Record<string, StoreKind>;

type StoreKey = keyof typeof STORE_KEY_TYPE_MAP;

export type StoreCollectionKey = {
  [K in StoreKey]: (typeof STORE_KEY_TYPE_MAP)[K] extends 'collection' ? K : never;
}[StoreKey];

export type StoreDocumentKey = {
  [K in StoreKey]: (typeof STORE_KEY_TYPE_MAP)[K] extends 'document' ? K : never;
}[StoreKey];