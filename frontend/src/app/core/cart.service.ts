import { Injectable, afterNextRender, computed, signal } from '@angular/core';
import { Product, ProductColor } from './product.model';

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  price: number;
  color: string;
  colorHex: string;
  icon: string;
  imageUrl: string;
  qty: number;
}

const STORAGE_KEY = 'cart3d';

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly items = signal<CartItem[]>([]);
  readonly open = signal(false);
  readonly count = computed(() => this.items().reduce((sum, i) => sum + i.qty, 0));
  readonly total = computed(() => this.items().reduce((sum, i) => sum + i.price * i.qty, 0));

  constructor() {
    // Solo se lee localStorage en el navegador, nunca en el servidor SSR
    afterNextRender(() => this.items.set(this.read()));
  }

  add(product: Product, color: ProductColor, qty: number) {
    const key = `${product._id}|${color.name}`;
    const existing = this.items().find(i => i.key === key);

    const next = existing
      ? this.items().map(i => (i.key === key ? { ...i, qty: i.qty + qty } : i))
      : [
          ...this.items(),
          {
            key,
            productId: product._id,
            name: product.name,
            price: product.price,
            color: color.name,
            colorHex: color.hex,
            icon: product.icon ?? 'cube',
            imageUrl: product.imageUrl ?? '',
            qty,
          },
        ];

    this.save(next);
  }

  changeQty(index: number, delta: number) {
    const next = this.items()
      .map((i, idx) => (idx === index ? { ...i, qty: i.qty + delta } : i))
      .filter(i => i.qty > 0);
    this.save(next);
  }

  remove(index: number) {
    this.save(this.items().filter((_, idx) => idx !== index));
  }

  clear() {
    this.save([]);
  }

  private save(list: CartItem[]) {
    this.items.set(list);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  private read(): CartItem[] {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      if (!Array.isArray(data)) return [];
      // Descarta lo guardado con el formato viejo de la versión estática (sin productId ni price)
      return data.filter(
        (i): i is CartItem => typeof i?.productId === 'string' && typeof i?.price === 'number',
      );
    } catch {
      return [];
    }
  }
}
