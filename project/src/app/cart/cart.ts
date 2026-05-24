import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartItem, CartService } from '../exports';
import { NotificationService } from '../../notification.export';

@Component({
  selector: 'app-cart',
  imports: [RouterLink, FormsModule],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart {
  cartService = inject(CartService);
  showCheckoutForm = false;
  addressFormSaved = false;
  paymentFormSaved = false;
  completedOrder: { products: number; quantity: number; total: number } | null = null;
  deliveryData = {
    fullName: '',
    phone: '',
    city: '',
    address: '',
    zipCode: '',
  };
  paymentData = {
    cardName: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
  };

  private notification = inject(NotificationService);

  ngOnInit() {
    this.cartService.loadCart().subscribe({
      error: () => {
        this.notification.error('Failed to load cart data. Please try again later.');
      },
    });
  }
  increase(item: CartItem) {
    this.cartService.updateQuantity(item.productId, item.quantity + 1).subscribe({
      error: () => {
        this.notification.error('Unable to increase the number');
      },
    });
  }
  decrease(item: CartItem) { 
    this.cartService.updateQuantity(item.productId, item.quantity - 1).subscribe({
      error: () => {
        this.notification.error('Unable to reduce the number');
      },
    });
   }
   deleteItem(productId: string) {
    this.cartService.deleteItem(productId).subscribe({
      next: () => {
        this.notification.success('Product removed from cart');
      },
      error: () => {
        this.notification.error('Product deletion failed.');
      },
    });
   }

  deleteAll() {
    this.cartService.clearCart().subscribe({
      next: () => {
        this.resetCheckout();
        this.notification.success('Cart cleared');
      }, 
      error: () => {
        this.notification.error('Unable to clear cart.');
      },
    });
  }
  openCheckoutForm() {
    this.completedOrder = null;
    this.showCheckoutForm = true;
  }
  saveAddress(isValid: boolean | null) {
    if (!isValid) {
      this.notification.error('Fill in all required address fields.');
      return;
    }
    this.addressFormSaved = true;
    this.notification.success('Address saved');
   }

  savePayment(isValid: boolean | null) {
    const cardDigits = this.paymentData.cardNumber.replace(/\D/g, '');
    const expiryDigits = this.paymentData.expiry.replace(/\D/g, '');
    const cvvDigits = this.paymentData.cvv.replace(/\D/g, '');
    if (!isValid || cardDigits.length < 16 || expiryDigits.length < 4 || cvvDigits.length < 3) {
      this.notification.error('Fill in your card details correctly.');
      return;
    }
    this.paymentFormSaved = true;
    this.notification.success('The card is saved');
  }
  formatCardNumber() {
    const digits = this.paymentData.cardNumber.replace(/\D/g, '').slice(0, 16);
    this.paymentData.cardNumber = digits.replace(/(.{4})/g, '$1 ').trim();
    this.paymentFormSaved = false;
  }

  formatExpiry() {
    const digits = this.paymentData.expiry.replace(/\D/g, '').slice(0, 4);
    if (digits.length > 2) {
      this.paymentData.expiry = `${digits.slice(0, 2)}/${digits.slice(2)}`;
    } else {
      this.paymentData.expiry = digits;
    }
    this.paymentFormSaved = false;
  }
  formatCvv() {
    this.paymentData.cvv = this.paymentData.cvv.replace(/\D/g, '').slice(0, 3);
    this.paymentFormSaved = false;
  }
  markAddressChanged() {
    this.addressFormSaved = false;
  }
  markPaymentChanged() {
    this.paymentFormSaved = false;
  }

  checkout() {
    if (!this.addressFormSaved || !this.paymentFormSaved) {
      this.notification.error('Save the address and card forms first.');
      return;
    }

    const orderInfo = {
      products: this.cartService.cart()?.total?.products ?? 0,
      quantity: this.cartService.totalQuantity(),
      total: this.cartService.totalPrice(),
    };

    this.cartService.checkout().subscribe({
      next: () => {
        this.resetCheckout();
        this.completedOrder = orderInfo;
        this.notification.success('The order was successfully completed.');
      },
      error: () => {
        this.notification.error('Checkout failed');
      },
    });
  }
  private resetCheckout() {
    this.showCheckoutForm = false;
    this.addressFormSaved = false;
    this.paymentFormSaved = false;
    this.deliveryData = {
      fullName: '',
      phone: '',
      city: '',
      address: '',
      zipCode: '',
    };
    this.paymentData = {
      cardName: '',
      cardNumber: '',
      expiry: '',
      cvv: '',
    };
  }

}
