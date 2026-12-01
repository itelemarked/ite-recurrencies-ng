import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideSignalFormsConfig } from '@angular/forms/signals';
import { NG_STATUS_CLASSES } from '@angular/forms/signals/compat';
import { provideIonicAngular } from '@ionic/angular/standalone';
import { provideFirebase } from '@core/database/store/firebase-adapter/firebase.init';
import { routes } from './app.routes';
import type { ApplicationConfig} from '@angular/core';



export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideIonicAngular({
      useSetInputAPI: true,
    }),
    provideZonelessChangeDetection(),
    provideSignalFormsConfig({
      classes: NG_STATUS_CLASSES
    }),
    provideFirebase()
  ],
};
