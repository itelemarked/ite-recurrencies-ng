// import { Injectable, inject } from '@angular/core';
// import { FileAService } from './fileA';      // ❌ import/no-cycle

// @Injectable({ providedIn: 'root' })
// export class FileBService {
//   private readonly auth = inject(FileAService);

//   clear() { /* ... */ }
//   isLoggedIn() { return !!this.auth; }
// }

import { functionA } from './fileA';

export function functionB(): string {
  return 'B';
}

export function triggerCycle(): string {
  return functionA();
}