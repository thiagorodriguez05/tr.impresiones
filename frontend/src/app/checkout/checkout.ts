
import { HttpErrorResponse } from '@angular/common/http';
import { Component, afterNextRender, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { CartItem, CartService } from '../core/cart.service';
import { iconFor } from '../core/icons';
import { OrderInput, OrdersService } from '../core/orders.service';
import { AuthService } from '../core/services/auth.service';
import { formatMoney } from '../core/utils';
import {
  CheckoutFormComponent,
  CustomerData
} from '../cart/checkout-form/checkout-form';

@Component({
  selector: 'app-checkout',
  imports: [CheckoutFormComponent, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.scss',
})
export class CheckoutComponent {
  readonly cart = inject(CartService);
  readonly auth = inject(AuthService);

  private orders = inject(OrdersService);
  private router = inject(Router);

  readonly fmt = formatMoney;
  readonly sending = signal(false);
  readonly error = signal('');

  constructor() {
    afterNextRender(() => {
      if (!this.cart.items().length) {
        this.router.navigateByUrl('/catalogo');
      }
    });
  }

  icon(item: CartItem): string {
    return iconFor(item.icon, item.colorHex);
  }

  onCustomer(d: CustomerData) {
    if (this.sending()) return;

    const items = this.cart.items();

    if (!items.length) {
      this.error.set('Tu carrito está vacío.');
      return;
    }

    const body: OrderInput = {
      customer: {
        name: d.name,
        surname: d.surname,
        dni: d.dni,
        email: d.email,
        phone: d.phone,
        country: d.country,
        contact: d.phone,
      },

      shipping: d.shipping,

      items: items.map(i => ({
        productId: i.productId,
        color: i.color,
        qty: i.qty,
      })),
    };

    this.sending.set(true);
    this.error.set('');

    this.orders.checkout(body).subscribe({
      next: res => {
        this.cart.clear();
        window.location.href = res.initPoint;
      },

      error: (err: HttpErrorResponse) => {
        this.sending.set(false);

        const msg = err.error?.message;

        this.error.set(
          Array.isArray(msg)
            ? msg.join(' ')
            : typeof msg === 'string'
              ? msg
              : 'No pudimos iniciar el pago. Revisá tu conexión e intentá de nuevo.',
        );
      },
    });
  }
}
