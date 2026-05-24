import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService, CartService } from '../exports';
import { NotificationService } from '../../notification.export';

@Component({
  selector: 'app-product-details',
  imports: [RouterLink],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css',
})
export class ProductDetails {
  product = signal<any>(null);
  selectedImage = signal<string | null>(null);
  isAdding = signal(false);

  private http = inject(HttpClient);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cartService = inject(CartService);
  private authService = inject(AuthService);
  private notification = inject(NotificationService);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.router.navigateByUrl('/products');
      return;
    }

    this.getProduct(id);
  }

  getProduct(id: string) {
    this.http.get<any>(`https://api.everrest.educata.dev/shop/products/id/${id}`).subscribe({
      next: (data) => {
        this.product.set(data);
        this.selectedImage.set(null);
      },
      error: () => this.notification.error('Product details could not be loaded.'),
    });
  }

  addToCart() {
    const product = this.product();

    if (!product) {
      return;
    }

    if (!this.authService.isLoggedIn()) {
      this.notification.info('Log in first');
      this.router.navigateByUrl('/log-in');
      return;
    }

    this.isAdding.set(true);

    this.cartService.addProduct(product._id).subscribe({
      next: () => {
        this.notification.success('Product added to cart');
        this.isAdding.set(false);
      },
      error: () => {
        this.notification.error('Failed to add product to cart');
        this.isAdding.set(false);
      },
    });
  }
}
