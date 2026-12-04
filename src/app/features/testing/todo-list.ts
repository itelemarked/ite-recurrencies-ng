
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { IonicModule } from '@ionic/angular';


@Component({
  selector: 'app-todo-list-a',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonicModule],
  template: `    
    <ion-list [inset]="true">
      @for (todo of todos(); track todo.id) {
        <ion-item (click)="toggleCompleted.emit(todo.id)">
          <ion-label>{{todo.id}} - {{todo.title}}</ion-label>
          <ion-note [color]="todo.completed ? 'primary' : 'warning'">{{todo.completed}}</ion-note>
        </ion-item>
      } @empty {
        <li>No todos</li>
      }
    </ion-list>
  `,
})
export class TodoList {
  todos = input.required<{id: string, title: string, completed: boolean}[]>()
  toggleCompleted = output<string>()
}