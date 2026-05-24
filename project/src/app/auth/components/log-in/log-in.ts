import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, ISignInData, IAuthResponse } from '../../../exports';
import { NotificationService } from '../../../../notification.export';


@Component({
  selector: 'app-log-in',
  imports: [ FormsModule, RouterLink ],
  templateUrl: './log-in.html',
  styleUrl: './log-in.css',
})

export class LogIn {
  signInData: ISignInData = {
    email: '',
    password: '',
  }

  private http = inject(HttpClient);
  private router = inject(Router);
  private authService = inject(AuthService);
  private notification = inject(NotificationService);
  
  constructor() {
    const registeredEmail = sessionStorage.getItem('registered_email');

    if (registeredEmail) {
      this.signInData.email = registeredEmail;
      sessionStorage.removeItem('registered_email');
    }
  }

  onSubmit() {
    this.http
    .post<IAuthResponse>('https://api.everrest.educata.dev/auth/sign_in', this.signInData)
    .subscribe({
      next: (data) => {
        this.authService.setTokens(data);
        this.router.navigateByUrl('/profile');
        this.notification.success('Successfully logged in');
      },
      error: () => {
        this.notification.error('Email or password is incorrect');
      }
    })
  }


}
