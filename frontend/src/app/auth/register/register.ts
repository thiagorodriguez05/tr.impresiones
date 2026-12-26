import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  name = '';
  email = '';
  password = '';
  confirmPassword = '';

  error = signal('');
  loading = signal(false);

  submit() {
    this.error.set('');

    if (
      !this.name.trim() ||
      !this.email.trim() ||
      !this.password ||
      !this.confirmPassword
    ) {
      this.error.set('Completá todos los campos.');
      return;
    }

    if (this.name.trim().length < 2) {
      this.error.set('El nombre debe tener al menos 2 caracteres.');
      return;
    }

    if (this.password.length < 8) {
      this.error.set('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.error.set('Las contraseñas no coinciden.');
      return;
    }

    this.loading.set(true);

    this.auth.register(
      this.name.trim(),
      this.email.trim().toLowerCase(),
      this.password,
    ).subscribe({
      next: res => {
        this.loading.set(false);

        if (res.user.role !== 'customer') {
          this.auth.logout();
          this.error.set('No se pudo crear una cuenta de cliente.');
          return;
        }

        this.router.navigateByUrl('/catalogo');
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);

        if (err.status === 0) {
          this.error.set('No hay conexión con el servidor.');
        } else if (err.status === 409) {
          this.error.set('Ya existe una cuenta con ese correo electrónico.');
        } else if (err.status === 400) {
          this.error.set('Revisá los datos ingresados.');
        } else {
          this.error.set('Ocurrió un error al crear la cuenta.');
        }
      },
    });
  }
}