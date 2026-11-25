import { Observable } from 'rxjs';
import { onSnapshot } from 'firebase/firestore';
import type { DocumentReference, Query } from 'firebase/firestore';
import type { Identifiable, StoreData } from '../store.types';

/** Realtime listener on a collection or query. Each item gets the store-owned `_uid`. */
export function fromCollectionSnapshot(query: Query): Observable<Identifiable<StoreData>[]> {
  return new Observable<Identifiable<StoreData>[]>((subscriber) =>
    onSnapshot(
      query,
      (snapshot) =>
        subscriber.next(snapshot.docs.map((d) => ({ ...d.data(), _uid: d.id }))),
      (error) => subscriber.error(error),
    ),
  );
}

/** Realtime listener on a single document. Emits `null` if it doesn't exist. */
export function fromDocumentSnapshot(ref: DocumentReference): Observable<StoreData | null> {
  return new Observable<StoreData | null>((subscriber) =>
    onSnapshot(
      ref,
      (snapshot) => subscriber.next(snapshot.exists() ? snapshot.data() : null),
      (error) => subscriber.error(error),
    ),
  );
}

