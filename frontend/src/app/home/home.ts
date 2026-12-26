import { Component, afterNextRender, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../core/config';
import { CartService } from '../core/cart.service';
import { ProductsService } from '../core/products.service';
import { HeroComponent } from '../hero/hero';

@Component({
  selector: 'app-home',
  imports: [RouterLink, HeroComponent],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class HomeComponent {
  readonly cart = inject(CartService);
  private api = inject(ProductsService);

  readonly quoteUrl = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent('Hola, quiero una cotización a medida.')}`;
  readonly productCount = signal<number | null>(null);

  constructor() {
    // Solo pide datos en el navegador, no durante el render del servidor
    afterNextRender(() => {
      this.api.getProducts().subscribe({
        next: list => this.productCount.set(list.length),
        error: () => this.productCount.set(null),
      });
    });
  }
}
