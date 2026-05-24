import { Component, Input, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService, CartService } from '../exports';
import { NotificationService } from '../../notification.export'; 


@Component({
  selector: 'app-product-card',
  imports: [RouterLink],
  templateUrl: './product-card.html',
  styleUrl: './product-card.css',
})
export class ProductCard {
  @Input() product: any;

  isAdding = signal(false);

  private cartService = inject(CartService);
  private authService = inject(AuthService);
  private notification = inject(NotificationService);
  private router = inject(Router);

  addToCart() {
    if (!this.authService.isLoggedIn()) {
      this.notification.info('Log in first');
      this.router.navigateByUrl('/log-in');
      return;
    }

    this.isAdding.set(true);

    this.cartService.addProduct(this.product._id).subscribe({
      next: () => {
        this.notification.success('Product added to cart');
        this.isAdding.set(false);
      },
      error: () => {
        this.notification.error('Failed to add product to cart');
        this.isAdding.set(false);
      },
    })
  }
}
