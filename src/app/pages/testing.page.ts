import { Component, inject } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { AuthService } from '@core/auth/auth.service';
import { TestingAuth } from '../features/testing/testing-auth';

@Component({
  selector: 'app-testing-page',
  imports: [IonicModule, TestingAuth],
  template: `
    <ion-header collapse="fade" [translucent]="true">
      <ion-toolbar>
        <ion-title>Testing</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content [forceOverscroll]="false" class="ion-padding">
      
    <section>
      <app-testing-auth 
        [userEmail]="authService.user()?.email"
        [isLoading]="authService.isLoading()"
        [errorCodes]="authService.error() === null ? [] : [authService.error()!.code]"
        (login)="authService.login($event.email, $event.password)"
        (signup)="authService.signup($event.email, $event.password)"
        (logout)="authService.logout()"
      />
    </section>

    </ion-content>
  `,
  styles: [`
    section {
      border: 1px solid grey; 
      border-radius: 16px; 
      padding: 16px; 
      margin: 16px;
    }
  `],
})
export class TestingPage { 
  protected authService = inject(AuthService)
}




