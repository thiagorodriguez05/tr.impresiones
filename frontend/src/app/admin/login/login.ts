import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';

  error = signal('');
  loading = signal(false);

  submit() {
    this.error.set('');

    if (!this.email.trim() || !this.password) {
      this.error.set('Completá todos los campos.');
      return;
    }

    this.loading.set(true);

    this.auth.login(this.email.trim(), this.password).subscribe({
      next: res => {
        this.loading.set(false);

        // Redirigir según el rol devuelto por el backend.
        if (res.user.role === 'admin') {
          this.router.navigateByUrl('/admin');
          return;
        }

        if (res.user.role === 'customer') {
          this.router.navigateByUrl('/catalogo');
          return;
        }

        // Si el rol no es reconocido, cerrar la sesión.
        this.auth.logout();
        this.error.set('Tu cuenta no tiene un rol válido.');
      },

      error: (err: HttpErrorResponse) => {
        this.loading.set(false);

        this.error.set(
          err.status === 0
            ? 'No hay conexión con el servidor. Intentá nuevamente.'
            : 'Email o contraseña incorrectos.',
        );
      },
    });
  }
}
