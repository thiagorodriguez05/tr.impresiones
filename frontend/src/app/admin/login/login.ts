
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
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
  private route = inject(ActivatedRoute);

  // La ruta determina qué tipo de usuario puede ingresar.
  readonly mode: 'admin' | 'customer' =
    this.route.snapshot.data['mode'] === 'customer'
      ? 'customer'
      : 'admin';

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

        // Evita que un cliente ingrese al panel administrativo
        // y que un administrador use el acceso de clientes.
        if (res.user.role !== this.mode) {
          this.auth.logout();

          this.error.set(
            this.mode === 'admin'
              ? 'Esta cuenta no es de administrador.'
              : 'Esta cuenta no es de cliente.',
          );
          return;
        }

        if (this.mode === 'admin') {
          this.router.navigateByUrl('/admin');
        } else {
          this.router.navigateByUrl('/catalogo');
        }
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
