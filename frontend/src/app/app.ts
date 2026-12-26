import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { CartDrawerComponent } from './cart/cart-drawer';
import { FooterComponent } from './footer/footer';
import { NavbarComponent } from './navbar/navbar';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent, FooterComponent, CartDrawerComponent],
  template: `
    @if (!inAdmin()) {
      <app-navbar />
    }

    <router-outlet />

    @if (!inAdmin()) {
      <app-footer />
      <app-cart-drawer />
    }
  `,
})
export class App {
  private router = inject(Router);

  // true cuando la ruta es /admin o /admin/login: ahí va el layout de administración
  readonly inAdmin = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map(e => e.urlAfterRedirects.startsWith('/admin')),
    ),
    { initialValue: this.router.url.startsWith('/admin') },
  );
}
