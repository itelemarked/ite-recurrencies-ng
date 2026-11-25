import { Component, signal } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { TodoListComponent } from './testing-todos/todo-list';
import { HelloComponent } from './testing-todos/hello-world';


type View = 'todos' | 'hello';

@Component({
  selector: 'app-testing-page',
  imports: [IonicModule, TodoListComponent, HelloComponent],
  template: `
    <ion-header collapse="fade" [translucent]="true">
      <ion-toolbar>
        <ion-title>Testing</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content [forceOverscroll]="false">

      <button type="button" (click)="toggle()">
      Switch to {{ view() === 'todos' ? 'hello' : 'todos' }}
    </button>

    @if (view() === 'todos') {
      <app-todo-list />
    } @else {
      <app-hello />
    }

    </ion-content>
  `,
  styles: [``],
})
export class TestingPage { 
  protected readonly view = signal<View>('todos');

  protected toggle(): void {
    this.view.update((v) => (v === 'todos' ? 'hello' : 'todos'));
  }
}




