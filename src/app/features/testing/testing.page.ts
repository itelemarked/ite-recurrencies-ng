import { Component, signal } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { TodoListBComponent } from './testing-todos/todo-list-b';
import { HelloComponent } from './testing-todos/hello-world';
import { TodoListAComponent } from './testing-todos/todo-list-a';


type View = 'todoA' | 'todoB' | 'hello';

@Component({
  selector: 'app-testing-page',
  imports: [IonicModule, TodoListAComponent, TodoListBComponent, HelloComponent],
  template: `
    <ion-header collapse="fade" [translucent]="true">
      <ion-toolbar>
        <ion-title>Testing</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content [forceOverscroll]="false" class="ion-padding">
      <ion-button size="small" (click)="change('hello')">home</ion-button>
      <ion-button size="small" (click)="change('todoA')">Todo A</ion-button>
      <ion-button size="small" (click)="change('todoB')">Todo B</ion-button>

      @if (view() === 'hello') {
        <app-hello />
      } @else if(view() === 'todoA') {
        <app-todo-list-a />
      } @else {
        <app-todo-list-b />
      }

    </ion-content>
  `,
  styles: [``],
})
export class TestingPage { 
  protected readonly view = signal<View>('hello');

  protected change(view: View): void {
    this.view.set(view);
  }
}




