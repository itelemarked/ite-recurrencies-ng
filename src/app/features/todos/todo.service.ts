// features/todos/todo.service.ts
import { Injectable, computed, inject } from '@angular/core';
import { Store } from '../../core/database/store/store.service';
import { isTodo } from './todo.types';
import type { Identifiable } from '../../core/database/store/store.types';
import type { Todo } from './todo.types';

const isIdentifiableTodo = (value: unknown): value is Identifiable<Todo> =>
  isTodo(value) && typeof (value as { id?: unknown }).id === 'string';

@Injectable({ providedIn: 'root' })
export class TodoService {
  private readonly store = inject(Store).collection('todos'); // CollectionStore<StoreData>

  /** Call in an injection context (field initializer or constructor). */
  getItems() {
    const raw = this.store.getItems();
    const items = computed(() => raw() as readonly unknown[]);

    return {
      valid: computed(() => items().filter(isIdentifiableTodo)),
      invalid: computed(() => items().filter((item) => !isIdentifiableTodo(item))),
    };
  }

  addItem(todo: Todo): void {
    if (!isTodo(todo)) return; // runtime guard for untyped input
    this.store.addItem(todo);
  }

  setItem(id: string, todo: Todo): void {
    if (!isTodo(todo)) return;
    this.store.setItem(id, todo);
  }

  updateItem(id: string, changes: Partial<Todo>): void {
    this.store.updateItem(id, changes);
  }

  deleteItem(id: string): void {
    this.store.deleteItem(id);
  }
}
