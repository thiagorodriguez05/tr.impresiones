import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../core/config';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class FooterComponent {
  readonly brand = SITE.brand;
  readonly email = SITE.email;
  readonly whatsappUrl = `https://wa.me/${SITE.whatsapp}`;
  readonly year = new Date().getFullYear();
}
