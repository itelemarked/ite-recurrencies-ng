import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { StoreService } from '@core/database/store/store.service';
import { TodoService } from '../../todos/todo.service';


type CompletedTodo = {
  completed: true,
  title: string
}

function isCompletedTodo(value: unknown): value is CompletedTodo {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate['title'] === 'string' &&
    typeof candidate['completed'] === 'boolean' && candidate['completed'] === true
  );
}

@Component({
  selector: 'app-todo-list-b',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [JsonPipe],
  template: `
    <p>loading: {{ isLoading() }} | errors: {{ errors() | json }}</p>
    <ul>
      @for (todo of todos(); track todo._uid) {
        <li>[{{ todo.completed ? 'x' : ' ' }}] {{ todo.title }}</li>
      } @empty {
        <li>No todos</li>
      }
    </ul>
  `,
})
export class TodoListBComponent {
  private todoService = inject(TodoService)
  private storeService = inject(StoreService)

  protected todos = this.storeService.collection('todos').getItems(isCompletedTodo)
  protected isLoading = this.todoService.isLoading
  protected errors = this.todoService.errors
}