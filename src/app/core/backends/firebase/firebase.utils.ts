import { Observable } from "rxjs";
import { onAuthStateChanged } from "firebase/auth";
import { onSnapshot } from "firebase/firestore";
import type { CollectionReference, DocumentData, Query } from "firebase/firestore";
import type { Auth, User} from "firebase/auth";
import type { RawData } from "@core/store/store.types";


/**
 * Converts the onAuthStateChanged callback into an observable.
 * According to the docs, it never completes nor errors.
 * Emits once on subscription with the persisted session (or null),
 * then on every sign-in/sign-out. Unsubscribing removes the listener.
 */
export function fromAuthStateChange(auth: Auth): Observable<User | null> {
  return new Observable<User | null>((subscriber) =>
    onAuthStateChanged(auth, (user) => subscriber.next(user)),
  );
}

/**
 * Converts the onSnapshot callback into an observable of the documents.
 * Emits the current documents on subscription, then on every change
 * (local writes are included immediately). Never completes.
 * Errors (e.g. permission-denied) end the listener and error the observable.
 * Unsubscribing removes the listener.
 */
export function fromCollectionSnapshot(query: Query<DocumentData, DocumentData>): Observable<RawData[]> {
  return new Observable<RawData[]>((subscriber) =>
    onSnapshot(
      query,
      (snapshot) =>
        subscriber.next(snapshot.docs.map((d) => ({ ...d.data(), id: d.id }))),
      (error) => subscriber.error(error),
    ),
  );
}
