
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { TodoService } from '../../todos/todo.service';
import type { Todo } from '../../todos/todo.types';
import type { Identifiable } from '@core/database/store/store.types';


@Component({
  selector: 'app-todo-list-a',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonicModule],
  template: `
    <div>
      <div>isLoading: {{isLoading()}}</div>
      <div>errors: {{errors()}}</div>
    </div>
    
    <ion-list [inset]="true">
      @for (todo of todos(); track todo._uid) {
        <ion-item (click)="toggle(todo)">
          <ion-label>{{todo._uid}} - {{todo.title}}</ion-label>
          <ion-note [color]="todo.completed ? 'primary' : 'warning'">{{todo.completed}}</ion-note>
        </ion-item>
      } @empty {
        <li>No todos</li>
      }
      
      
    </ion-list>
    
  `,
})
export class TodoListAComponent {
  private readonly todoService = inject(TodoService)

  protected todos = this.todoService.getTodos()
  protected isLoading = this.todoService.isLoading
  protected errors = this.todoService.errors

  protected toggle(todo: Identifiable<Todo>) {
    this.todoService.updateItem(todo._uid, {completed: !todo.completed})
  }
}