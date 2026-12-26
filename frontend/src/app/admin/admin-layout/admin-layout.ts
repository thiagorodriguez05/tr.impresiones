import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';

type Tab = 'productos' | 'pedidos';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterLink, RouterOutlet],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.scss',
})
export class AdminLayoutComponent {
  readonly auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  menuOpen = signal(false);

  // La sección activa sale de la URL (?tab=pedidos). Los links de la barra la cambian
  readonly tab = toSignal(
    this.route.queryParamMap.pipe(
      map(q => (q.get('tab') === 'pedidos' ? 'pedidos' : 'productos') as Tab),
    ),
    { initialValue: 'productos' as Tab },
  );

  readonly firstName = computed(() => this.auth.user()?.name.split(' ')[0] ?? 'Admin');
  readonly initial = computed(() => this.firstName().charAt(0).toUpperCase());

  toggleMenu() {
    this.menuOpen.update(open => !open);
  }

  logout() {
    this.menuOpen.set(false);
    this.auth.logout();
    this.router.navigateByUrl('/admin/login');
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
