import { inject, InjectionToken, isDevMode, makeEnvironmentProviders  } from '@angular/core';
import { initializeApp  } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { connectFirestoreEmulator, initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';
import type {FirebaseApp} from 'firebase/app';
import type {EnvironmentProviders} from '@angular/core';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCH5hQQ-umEKcyfISQJ-JaM8Bi22Q3VYlk",
  authDomain: "ite-recurrencies.firebaseapp.com",
  projectId: "ite-recurrencies",
  storageBucket: "ite-recurrencies.firebasestorage.app",
  messagingSenderId: "202558768735",
  appId: "1:202558768735:web:fd080d6a7c97259c687dea"
}

const FIREBASE_APP = new InjectionToken<FirebaseApp>('Firebase App');

/** These must be injected in the services which use Firestore and Auth. */
export const FIREBASE_STORE = new InjectionToken<Firestore>('Firebase Firestore Instance');
export const FIREBASE_AUTH = new InjectionToken<Auth>('Firebase Auth Instance');

export function provideFirebase(): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: FIREBASE_APP, useFactory: () => initializeApp(FIREBASE_CONFIG) },
    {
      provide: FIREBASE_STORE,
      useFactory: () =>{
        const db = initializeFirestore(inject(FIREBASE_APP), {
          ignoreUndefinedProperties: true,
          localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
        });

        if (isDevMode()) {
          connectFirestoreEmulator(db, '127.0.0.1', 8080);
        }

        return db;
      }
    },
    { provide: FIREBASE_AUTH, useFactory: () => {
        const auth = getAuth(inject(FIREBASE_APP));

        if (isDevMode()) {
          connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
        }

        return auth;
      }, },
  ]);
}
