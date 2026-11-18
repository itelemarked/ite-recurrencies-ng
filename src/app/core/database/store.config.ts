
export const STORE_PATH_NAMES = {
  documents: [
    'settings'
  ],
  collections: [
    'recurrencies',
    'brbs'
  ],
} as const satisfies {documents: string[], collections: string[]}


export type DocumentPathName = (typeof STORE_PATH_NAMES)['documents'][number];
export type CollectionPathName = (typeof STORE_PATH_NAMES)['collections'][number];

