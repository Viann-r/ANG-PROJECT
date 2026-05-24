import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Navigation } from '../navigation/navigation';
import { MobNav } from '../mob-nav/mob-nav';
import { AuthService } from '../exports';

@Component({
  selector: 'app-header',
  imports: [Navigation, MobNav, RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  authService = inject(AuthService);
  isMenuOpen = signal(false);

  menuToggle() {
    this.isMenuOpen.update(() => !this.isMenuOpen());
  }
}
