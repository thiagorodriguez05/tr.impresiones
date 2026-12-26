
import { Component, OnInit, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SessionUser } from '../../core/services/auth.service';

export interface CustomerData {
  name: string;
  surname: string;
  dni: string;
  email: string;
  phone: string;
  country: string;
  shipping: {
    method: 'envio' | 'retiro';
    province?: string;
    locality?: string;
    postalCode?: string;
    address?: string;
  };
}

@Component({
  selector: 'app-checkout-form',
  imports: [FormsModule],
  templateUrl: './checkout-form.html',
  styleUrl: './checkout-form.scss',
})
export class CheckoutFormComponent implements OnInit {
  readonly account = input<SessionUser | null>(null);
  readonly submitted = output<CustomerData>();
  readonly error = signal('');

  name = '';
  surname = '';
  dni = '';
  email = '';
  phone = '';
  country = 'Argentina';

  shippingMethod: 'envio' | 'retiro' = 'envio';
  province = '';
  locality = '';
  postalCode = '';
  address = '';

  ngOnInit() {
    const a = this.account();

    if (a) {
      this.name = a.name;
      this.email = a.email;
    }
  }

  submit() {
    this.error.set('');

    const a = this.account();
    const name = (a?.name ?? this.name).trim();
    const surname = this.surname.trim();
    const dni = this.dni.trim();
    const email = (a?.email ?? this.email).trim();
    const phone = this.phone.trim();
    const country = this.country.trim();

    if (!name || !surname || !dni || !email || !phone || !country) {
      this.error.set('Completá todos los datos personales.');
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      this.error.set('Revisá el email, parece incompleto.');
      return;
    }

    if (phone.replace(/\D/g, '').length < 8) {
      this.error.set('Ingresá un teléfono válido con código de país.');
      return;
    }

    if (!/^\d{7,10}$/.test(dni.replace(/\D/g, ''))) {
      this.error.set('Ingresá un DNI válido.');
      return;
    }

    if (this.shippingMethod === 'envio') {
      if (
        !this.province.trim() ||
        !this.locality.trim() ||
        !this.postalCode.trim() ||
        !this.address.trim()
      ) {
        this.error.set('Completá todos los datos de envío.');
        return;
      }
    }

    this.submitted.emit({
      name,
      surname,
      dni,
      email,
      phone,
      country,
      shipping: {
        method: this.shippingMethod,
        ...(this.shippingMethod === 'envio'
          ? {
              province: this.province.trim(),
              locality: this.locality.trim(),
              postalCode: this.postalCode.trim(),
              address: this.address.trim(),
            }
          : {}),
      },
    });
  }
}
