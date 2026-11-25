// todo-list.component.ts
import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TodoService } from '@core/database2/todo.service';


@Component({
  selector: 'app-todo-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [JsonPipe],
  template: `
    <p>loading: {{ isLoading() }} | errors: {{ errors() | json }}</p>
    <ul>
      @for (todo of todos(); track todo.id) {
        <li>[{{ todo.completed ? 'x' : ' ' }}] {{ todo.title }}</li>
      } @empty {
        <li>No todos</li>
      }
    </ul>
  `,
})
export class TodoListComponent {
  private readonly service = inject(TodoService);
  protected readonly todos = this.service.getItems();
  protected readonly isLoading = this.service.isLoading;
  protected readonly errors = this.service.errors;
}