import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, UpdateUserData, UserProfile } from '../../../exports';
import { NotificationService } from '../../../../notification.export';



@Component({
  selector: 'app-user',
  imports: [ FormsModule ],
  templateUrl: './user.html',
  styleUrl: './user.css',
})

export class User {
  userData = signal<UserProfile | null>(null);

  activeSection = signal('profile');
  activeSettingsForm = signal('');
  profileMessage = signal('');
  passwordMessage = signal('');

  editProfile: UpdateUserData = {
    firstName: '',
    lastName: '',
    age: 0,
    address: '',
    phone: '',
    zipcode: '',
    avatar: '',
    gender: 'MALE',  
  };

  passwordData = {
    oldPassword: '',
    newPassword: '',
  };

  private http = inject(HttpClient);
  private router = inject(Router);
  private authService = inject(AuthService);
  private notification = inject(NotificationService);

  ngOnInit() { 
    this.getUser()
   };

   getUser() {
    this.authService.getCurrentUser()
    .subscribe({
      next: (data) => {
        this.userData.set(data);
        this.editProfile = {
          firstName: data.firstName,
          lastName: data.lastName,
          age: data.age,
          address: data.address,
          phone: data.phone,
          zipcode: data.zipcode,
          avatar: data.avatar,
          gender: data.gender,
        };
      },
      error: () => {
        this.notification.error('Profile could not be loaded');
        this.authService.clearTokens();
        this.router.navigateByUrl('/log-in');
      },
    });
   }

   showProfile() {
    this.activeSection.set('profile');
  }

  showFavorites() {
    this.activeSection.set('favorites');
  }

  showOrders() {
    this.activeSection.set('orders');
  }

  showSettings() {
    this.activeSection.set('settings');
    this.activeSettingsForm.set('');
  }

  showEditProfileForm() {
    this.activeSettingsForm.set('profile');
  }

  showPasswordForm() {
    this.activeSettingsForm.set('password');
  }

  updateProfile() {
    this.authService.updateUser(this.editProfile)
    .subscribe({
      next: (data) => {
        this.userData.set(data);
        this.profileMessage.set('Profile updated successfully!');
      },
      error: () => {
        this.profileMessage.set('Could not update profile!');
      },
    });
  }

  changePassword() {
    const token = localStorage.getItem('access_token');
    this.http
    .patch<any>('https://api.everrest.educata.dev/auth/change_password', this.passwordData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
    .subscribe({
      next: (data) => {
        localStorage.setItem('access_token', data.access_token);
        localStorage.setItem('refresh', data.refresh_token);
        this.passwordData = {
          oldPassword: '',
          newPassword: '',
        };
        this.passwordMessage.set('Password changed successfully!');
      },
      error: () => {
        this.passwordMessage.set('Could not change password!')
      },
    });
  }

  logOut() {
    this.authService.clearTokens();
    this.router.navigateByUrl('/home');
  }
}
