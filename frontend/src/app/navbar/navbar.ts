import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../core/cart.service';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class NavbarComponent {
  readonly cart = inject(CartService);
  readonly auth = inject(AuthService);
  private router = inject(Router);

  menuOpen = signal(false);

  // Destino del botón de cuenta en la barra inferior del celular
  readonly accountLink = computed(() => {
    const user = this.auth.user();
    if (!user) return '/admin/login';
    return user.role === 'admin' ? '/admin' : '/mis-pedidos';
  });

  readonly firstName = computed(() => this.auth.user()?.name.split(' ')[0] ?? '');

  toggleMenu() {
    this.menuOpen.update(open => !open);
  }

  logout() {
    this.auth.logout();
    this.menuOpen.set(false);
    this.router.navigateByUrl('/');
  }

  // Cierra el menú al hacer clic fuera de él
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event) {
    if (!this.menuOpen()) return;
    const target = event.target as HTMLElement | null;
    if (!target?.closest('.account-wrap')) {
      this.menuOpen.set(false);
    }
  }
}