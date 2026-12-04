import { Component, output, input, computed } from "@angular/core";
import { IonicModule } from '@ionic/angular';


@Component({
  selector: 'app-testing-auth',
  imports: [
    IonicModule
  ],
  template: `
    <ion-button (click)="login.emit({email: 'aaa@aaa.com', password: '111111'})" style="margin: 0 4px;">Login aaa</ion-button>
    <ion-button (click)="login.emit({email: 'bbb@bbb.com', password: '222222'})" style="margin: 0 4px;">Login bbb</ion-button>
    <ion-button (click)="signup.emit({email: 'aaa@aaa.com', password: '111111'})" style="margin: 0 4px;">signup aaa</ion-button>
    <ion-button (click)="signup.emit({email: 'bbb@bbb.com', password: '222222'})" style="margin: 0 4px;">signup bbb</ion-button>
    <ion-button (click)="logout.emit()">logout</ion-button>

    <div>
      <div>User info: {{ userInfo() }}</div>
      <div>isLoading: {{ isLoading() }}</div>
      <div>errorCodes: {{ displayCodes() }}</div>
    </div>
  `,
  styles: [``]
})
export class TestingAuth {
  login = output<{email: string, password: string}>()
  signup = output<{email: string, password: string}>()
  logout = output<void>()
  userEmail = input.required<string | undefined>()
  isLoading = input.required<boolean>()
  errorCodes = input.required<string[]>()

  protected userInfo = computed(() => this.userEmail() === undefined 
  ? 'not authenticated... (undefined)' 
  : this.userEmail() === null 
  ? 'not authenticated... (null)' 
  : this.userEmail())

  protected displayCodes = computed(() => 
    this.errorCodes().length === 0
    ? 'no errors'
    : this.errorCodes().join(', ')
  )
}