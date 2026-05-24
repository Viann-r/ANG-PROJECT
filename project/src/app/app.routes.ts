import { Routes } from '@angular/router';
import { Home } from './home/home';
import { Products } from './products/products';
import { ProductDetails } from './product-details/product-details';
import { About } from './about/about';
import { Contact } from './contact/contact';
import { P404 } from './p404/p404';
import { Cart } from './cart/cart';
import { SignIn } from './auth/components/sign-in/sign-in';
import { LogIn } from './auth/components/log-in/log-in';
import { User } from './auth/components/user/user';
import { PasswordRecovery } from './auth/components/password-recovery/password-recovery';
import { guestGuard } from './guards/guest-guard';
import { authGuard } from './guards/auth-guard';




export const routes: Routes = [
    {path: '', redirectTo: 'home', pathMatch: 'full'},
    {path: 'home', component: Home, title: 'Home'},
    {path: 'about', component: About, title: 'About'},
    {path: 'products', component: Products, title: 'Products'},
    {path: 'products/:id', component: ProductDetails, title: 'Product Details'},
    {path: 'contact', component: Contact, title: 'Contact'},
    {path: 'cart', component: Cart, title: 'Cart', canActivate: [authGuard]},
    {path: 'auth', redirectTo: 'log-in', pathMatch: 'full'},
    {path: 'auth/sign-in', redirectTo: 'sign-in', pathMatch: 'full'},
    {path: 'auth/log-in', redirectTo: 'log-in', pathMatch: 'full'},
    {path: 'auth/password-recovery', redirectTo: 'password-recovery', pathMatch: 'full'},
    {path: 'sign-in', component: SignIn, title: 'Sign In', canActivate: [guestGuard]},
    {path: 'log-in', component: LogIn, title: 'Log In', canActivate: [guestGuard]},
    {path: 'profile', component: User, title: 'Profile', canActivate: [authGuard]},
    {path: 'user', redirectTo: 'profile', pathMatch: 'full'},
    {path: 'password-recovery', component: PasswordRecovery, title: 'Password Recovery', canActivate: [guestGuard]},
    { path: '**', component: P404 },
];
