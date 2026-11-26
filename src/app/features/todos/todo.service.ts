// features/todos/todo.service.ts
import { Injectable, computed, inject } from '@angular/core';
import { StoreService } from '../../core/database/store/store.service';
import { isTodo } from './todo.types';
import type { Todo } from './todo.types';

// const isIdentifiableTodo = (value: unknown): value is Identifiable<Todo> =>
//   isTodo(value) && typeof (value as { id?: unknown }).id === 'string';

@Injectable({ providedIn: 'root' })
export class TodoService {
  private readonly store = inject(StoreService).collection('todos')

  readonly isLoading = this.store.isLoading
  readonly errors = this.store.errors
  getTodos() {
    // return computed(() => this.store.getItems()())
    const data = this.store.getItems()
    return computed(() => {
      return data().filter(d => isTodo(d))
    })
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
