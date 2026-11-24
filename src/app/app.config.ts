import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideSignalFormsConfig } from '@angular/forms/signals';
import { NG_STATUS_CLASSES } from '@angular/forms/signals/compat';
import { provideIonicAngular } from '@ionic/angular/standalone';
import { routes } from './app.routes';
import type { ApplicationConfig} from '@angular/core';


// import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
// import { getAuth, provideAuth } from '@angular/fire/auth';
// import { getFirestore, provideFirestore } from '@angular/fire/firestore';
// import { getDatabase, provideDatabase } from '@angular/fire/database';

// import { FIREBASE_OPTIONS } from '@angular/fire/compat';

const firebaseConfig = {
  apiKey: 'AIzaSyCH5hQQ-umEKcyfISQJ-JaM8Bi22Q3VYlk',
  authDomain: 'ite-recurrencies.firebaseapp.com',
  projectId: 'ite-recurrencies',
  storageBucket: 'ite-recurrencies.firebasestorage.app',
  messagingSenderId: '202558768735',
  appId: '1:202558768735:web:fd080d6a7c97259c687dea',
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideIonicAngular({
      useSetInputAPI: true,
    }),
    provideZonelessChangeDetection(),
    provideSignalFormsConfig({
      classes: NG_STATUS_CLASSES
    })
    // provideZoneChangeDetection({ eventCoalescing: true }),
    // { provide: FIREBASE_OPTIONS, useValue: firebaseConfig }, // Needed for using angularfire compat API
    // provideFirebaseApp(() => initializeApp(firebaseConfig)),
    // provideAuth(() => getAuth()),
    // provideFirestore(() => getFirestore()),
    // provideDatabase(() => getDatabase()),
    // provideFirebaseApp(() =>
    //   initializeApp({
    //     apiKey: 'AIzaSyCH5hQQ-umEKcyfISQJ-JaM8Bi22Q3VYlk',
    //     authDomain: 'ite-recurrencies.firebaseapp.com',
    //     projectId: 'ite-recurrencies',
    //     storageBucket: 'ite-recurrencies.firebasestorage.app',
    //     messagingSenderId: '202558768735',
    //     appId: '1:202558768735:web:fd080d6a7c97259c687dea',
    //   }),
    // ),
  ],
};
