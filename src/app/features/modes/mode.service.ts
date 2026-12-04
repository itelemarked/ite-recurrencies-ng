// import { Injectable, inject } from '@angular/core';
// import { StoreService } from '../../core/database/store/store.service';
// import { isMode  } from './mode.types';
// import type {Mode} from './mode.types';



// @Injectable({ providedIn: 'root' })
// export class ModeService {
//   private readonly store = inject(StoreService).document('modes')
//   readonly isLoading = this.store.isLoading
//   readonly errors = this.store.errors
  
//   getModes = () => this.store.getItem(isMode) 
//   setItem = (mode: Mode): void => this.store.setItem(mode)
//   updateItem = (changes: Partial<Mode>): void => this.store.updateItem(changes)
//   deleteItem = (): void => this.store.deleteItem()
// }