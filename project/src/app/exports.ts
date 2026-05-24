import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject, signal, computed } from '@angular/core';
import { Observable, catchError, forkJoin, map, of, switchMap, tap, throwError } from 'rxjs';



export interface ISignInData {
  email: string;
  password: string;
}
export interface IAuthResponse {
  access_token: string;
  refresh_token: string;
}

export interface ISignIpData {
  firstName: string;
  lastName: string;
  age: number;
  email: string;
  password: string;
  address: string;
  phone: string;
  zipcode: string;
  avatar: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
}

export interface ISignUpData {
  firstName: string;
  lastName: string;
  age: number;
  email: string;
  password: string;
  address: string;
  phone: string;
  zipcode: string;
  avatar: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
}

export interface CartProduct {
  productId: string;
  quantity: number;
  pricePerQuantity: number;
  beforeDiscountPrice: number;
}

export interface CartData {
  _id: string;
  products: CartProduct[];
  total: {
    quantity: number;
    products: number;
    price: {
      current: number;
      beforeDiscount: number;
    };
  };
}

export interface CartItem extends CartProduct {
  product: any;
}

export interface UserProfile {
  _id?: string;
  firstName: string;
  lastName: string;
  age: number;
  email: string;
  address: string;
  phone: string;
  zipcode: string;
  avatar: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  role?: string;
  verified?: boolean;
}

export interface UpdateUserData {
  firstName: string;
  lastName: string;
  age: number;
  address: string;
  phone: string;
  zipcode: string;
  avatar: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  isLoggedIn = signal(Boolean(localStorage.getItem('access_token')));
  currentUser = signal<UserProfile | null>(null);

  private http = inject(HttpClient);
  private api = 'https://api.everrest.educata.dev/auth';

  setTokens(data: IAuthResponse) {
    localStorage.setItem('access_token', data.access_token);
    localStorage.setItem('refresh_token', data.refresh_token);
    this.isLoggedIn.set(true);
  }

  clearTokens() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    this.currentUser.set(null);
    this.isLoggedIn.set(false);
  }

  authOptions() {
    const token = localStorage.getItem('access_token');

    if (!token) {
      return null;
    }

    return {
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`,
      }),
    };
  }

  getCurrentUser(): Observable<UserProfile> {
    const options = this.authOptions();

    if (!options) {
      return throwError(() => new Error('No token'));
    }

    return this.http.get<UserProfile>(this.api, options).pipe(
      tap((user) => this.currentUser.set(user)),
    );
  }

  updateUser(data: UpdateUserData): Observable<UserProfile> {
    const options = this.authOptions();

    if (!options) {
      return throwError(() => new Error('No token'));
    }

    return this.http.patch<UserProfile>(`${this.api}/update`, data, options).pipe(
      tap((user) => this.currentUser.set(user)),
    );
  }
}

@Injectable({
  providedIn: 'root',
})
export class CartService {
  cart = signal<CartData | null>(null);
  items = signal<CartItem[]>([]);
  loading = signal(false);

  totalQuantity = computed(() => this.cart()?.total.quantity ?? 0);
  totalPrice = computed(() => this.cart()?.total.price.current ?? 0);

  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private cartApi = 'https://api.everrest.educata.dev/shop/cart';
  private productApi = 'https://api.everrest.educata.dev/shop/products/id';

  loadCart(): Observable<CartData | null> {
    const options = this.authService.authOptions();

    if (!options) {
      return throwError(() => new Error('No token'));
    }

    this.loading.set(true);

    return this.http.get<CartData>(this.cartApi, options).pipe(
      catchError(() => of(null)),
      switchMap((cart) => this.saveCart(cart)),
      tap(() => this.loading.set(false)),
      catchError((error) => {
        this.loading.set(false);
        return throwError(() => error);
      }),
    );
  }

  addProduct(productId: string): Observable<CartData | null> {
    const options = this.authService.authOptions();

    if (!options) {
      return throwError(() => new Error('No token'));
    }

    this.loading.set(true);

    return this.http.get<CartData>(this.cartApi, options).pipe(
      catchError(() => of(null)),
      switchMap((cart) => {
        const productInCart = cart?.products.find((item) => item.productId === productId);
        const quantity = (productInCart?.quantity ?? 0) + 1;
        const body = { id: productId, quantity };

        if (cart) {
          return this.http.patch<CartData>(`${this.cartApi}/product`, body, options);
        }

        return this.http.post<CartData>(`${this.cartApi}/product`, body, options);
      }),
      switchMap((cart) => this.saveCart(cart)),
      tap(() => this.loading.set(false)),
      catchError((error) => {
        this.loading.set(false);
        return throwError(() => error);
      }),
    );
  }

  updateQuantity(productId: string, quantity: number): Observable<CartData | null> {
    if (quantity < 1) {
      return this.deleteItem(productId);
    }

    const options = this.authService.authOptions();

    if (!options) {
      return throwError(() => new Error('No token'));
    }

    this.loading.set(true);

    return this.http
      .patch<CartData>(`${this.cartApi}/product`, { id: productId, quantity }, options)
      .pipe(
        switchMap((cart) => this.saveCart(cart)),
        tap(() => this.loading.set(false)),
        catchError((error) => {
          this.loading.set(false);
          return throwError(() => error);
        }),
      );
  }

  deleteItem(productId: string): Observable<CartData | null> {
    const options = this.authService.authOptions();

    if (!options) {
      return throwError(() => new Error('No token'));
    }

    this.loading.set(true);

    return this.http
      .delete<CartData>(`${this.cartApi}/product`, {
        ...options,
        body: { id: productId },
      })
      .pipe(
        switchMap((cart) => this.saveCart(cart)),
        tap(() => this.loading.set(false)),
        catchError((error) => {
          this.loading.set(false);
          return throwError(() => error);
        }),
      );
  }

  clearCart(): Observable<{ success: boolean }> {
    const options = this.authService.authOptions();

    if (!options) {
      return throwError(() => new Error('No token'));
    }

    this.loading.set(true);

    return this.http.delete<{ success: boolean }>(this.cartApi, options).pipe(
      tap(() => {
        this.cart.set(null);
        this.items.set([]);
        this.loading.set(false);
      }),
      catchError((error) => {
        this.loading.set(false);
        return throwError(() => error);
      }),
    );
  }

  checkout(): Observable<{ success: boolean; message: string }> {
    const options = this.authService.authOptions();

    if (!options) {
      return throwError(() => new Error('No token'));
    }

    this.loading.set(true);

    return this.http
      .post<{ success: boolean; message: string }>(`${this.cartApi}/checkout`, '', options)
      .pipe(
        tap(() => {
          this.cart.set(null);
          this.items.set([]);
          this.loading.set(false);
        }),
        catchError((error) => {
          this.loading.set(false);
          return throwError(() => error);
        }),
      );
  }

  private saveCart(cart: CartData | null): Observable<CartData | null> {
    this.cart.set(cart);

    if (!cart || cart.products.length === 0) {
      this.items.set([]);
      return of(cart);
    }

    const productRequests = cart.products.map((item) =>
      this.http.get<any>(`${this.productApi}/${item.productId}`).pipe(catchError(() => of(null))),
    );

    return forkJoin(productRequests).pipe(
      map((products) => {
        const items = cart.products.map((item, index) => ({
          ...item,
          product: products[index],
        }));

        this.items.set(items);
        return cart;
      }),
    );
  }

}
