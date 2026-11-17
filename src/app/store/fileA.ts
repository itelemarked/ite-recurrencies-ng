// import { Injectable, inject } from '@angular/core';
// import { FileBService } from './fileB';   // ❌ import/no-cycle


// @Injectable({ providedIn: 'root' })
// export class FileAService {
//   private readonly store = inject(FileBService);

//   signIn() {
//     this.store.clear();
//   }
// }

import { functionB } from './fileB';

export function functionA(): string {
  return 'A calls ' + functionB();
}