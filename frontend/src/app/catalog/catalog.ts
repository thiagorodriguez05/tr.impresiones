import { Component, inject, signal } from '@angular/core';
import { iconFor } from '../core/icons';
import { Product } from '../core/product.model';
import { ProductsService } from '../core/products.service';
import { formatMoney } from '../core/utils';
import { ProductModalComponent } from './product-modal';

@Component({
  selector: 'app-catalog',
  imports: [ProductModalComponent],
  templateUrl: './catalog.html',
  styleUrl: './catalog.scss',
})
export class CatalogComponent {
  private api = inject(ProductsService);

  readonly fmt = formatMoney;
  readonly categories = [
    { value: 'todos', label: 'Todos' },
    { value: 'figuras', label: 'Figuras' },
    { value: 'hogar', label: 'Hogar' },
    { value: 'utilidad', label: 'Utilidad' },
  ];

  current = signal('todos');
  products = signal<Product[]>([]);
  selected = signal<Product | null>(null);
  loading = signal(true);
  error = signal(false);

  constructor() {
    this.load();
  }

  setCategory(value: string) {
    this.current.set(value);
    this.load();
  }

  icon(p: Product): string {
    return iconFor(p.icon, p.colors[0]?.hex ?? '#ff7a1a');
  }

  private load() {
    this.loading.set(true);
    this.error.set(false);
    this.api.getProducts(this.current()).subscribe({
      next: list => {
        this.products.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }
}
