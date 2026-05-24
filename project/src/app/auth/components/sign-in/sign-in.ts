import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ISignUpData } from '../../../exports';
import { NotificationService } from '../../../../notification.export';

@Component({
  selector: 'app-sign-in',
  imports: [FormsModule, RouterLink],
  templateUrl: './sign-in.html',
  styleUrl: './sign-in.css',
})

export class SignIn {
  signUpData: ISignUpData = {
    firstName: '',
    lastName: '',
    age: 18,
    email: '',
    password: '',
    address: 'Tbilisi',
    phone: '',
    zipcode: '0100',
    avatar: 'https://api.dicebear.com/9.x/initials/svg?seed=User',
    gender: 'MALE',
  }

  private http = inject(HttpClient);
  private router = inject(Router);
  private notification = inject(NotificationService);

  onSubmit() {
    this.http
    .post<any>('https://api.everrest.educata.dev/auth/sign_up', this.signUpData)
    .subscribe({
      next: (data) => {
        sessionStorage.setItem('registered_email', data.email);
        this.router.navigateByUrl('/log-in');
        this.notification.success('Account created. Please log in.');
      },
      error: () => {
        this.notification.error('Registration failed');
      }
    })
  }
}
