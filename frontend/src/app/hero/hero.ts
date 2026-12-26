import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../core/config';

@Component({
  selector: 'app-hero',
  imports: [RouterLink],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class HeroComponent {
  readonly quoteUrl = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent('Hola, quiero una cotización a medida.')}`;
}
