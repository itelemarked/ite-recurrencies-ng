import { inject, Injectable } from '@angular/core';
import { DataStore } from '@core/store/store';
import { isValidSettings } from './settings.model';
import type { Settings } from './settings.model';
import type { StoreDocument } from '@core/store/store-data.types';

@Injectable({
  providedIn: 'root',
})
export class SettingsService implements StoreDocument<Settings> {
  private readonly store = inject(DataStore);
  private readonly document = this.store.document('settings', isValidSettings);

  readonly item = this.document.item;
  readonly isLoading = this.document.isLoading;
  readonly error = this.document.error;

  readonly setDoc = this.document.setDoc;
  readonly updateDoc = this.document.updateDoc;
  readonly deleteDoc = this.document.deleteDoc;
}
