
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CartItem, CartService } from '../core/cart.service';
import { iconFor } from '../core/icons';
import { formatMoney } from '../core/utils';

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './cart-drawer.html',
  styleUrl: './cart-drawer.scss',
})
export class CartDrawerComponent {
  readonly cart = inject(CartService);
  private router = inject(Router);

  readonly fmt = formatMoney;

  icon(item: CartItem): string {
    return iconFor(item.icon, item.colorHex);
  }

  // Cierra el carrito y lleva a la página donde se termina la compra.
  goToCheckout(): void {
    if (!this.cart.items().length) return;

    this.cart.open.set(false);
    this.router.navigateByUrl('/checkout');
  }
}
