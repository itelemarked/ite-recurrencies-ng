// todo-list.component.ts
import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TodoService } from '../../todos/todo.service';


@Component({
  selector: 'app-todo-list',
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
export class TodoListComponent {
  private readonly todoService = inject(TodoService);
  // eslint-disable-next-line
  protected readonly todos = this.todoService.getTodos();
  protected readonly isLoading = this.todoService.isLoading;
  protected readonly errors = this.todoService.errors;
}