import { Component, computed, inject, input, output, signal } from '@angular/core';
import { CartService } from '../core/cart.service';
import { iconFor } from '../core/icons';
import { Product, ProductColor } from '../core/product.model';
import { formatMoney } from '../core/utils';

@Component({
  selector: 'app-product-modal',
  templateUrl: './product-modal.html',
  styleUrl: './product-modal.scss',
})
export class ProductModalComponent {
  private cart = inject(CartService);

  product = input.required<Product>();
  closed = output<void>();

  readonly fmt = formatMoney;

  color = signal<ProductColor | null>(null);
  qty = signal(1);

  selectedColor = computed(() => this.color() ?? this.product().colors[0]);
  total = computed(() => this.product().price * this.qty());
  iconHtml = computed(() =>
    iconFor(this.product().icon, this.selectedColor()?.hex ?? '#ff7a1a'),
  );

  changeQty(delta: number) {
    this.qty.update(q => Math.max(1, q + delta));
  }

  add() {
    this.cart.add(this.product(), this.selectedColor(), this.qty());
    this.cart.open.set(true);
    this.closed.emit();
  }
}
