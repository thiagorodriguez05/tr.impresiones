import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MyOrder, OrdersService } from '../core/orders.service';
import { AuthService } from '../core/services/auth.service';
import { formatMoney } from '../core/utils';

const STATUS_LABELS: Record<string, string> = {
  pendiente: 'Pendiente de pago',
  pagado: 'Pagado',
  confirmado: 'Confirmado',
  en_produccion: 'En producción',
  enviado: 'Enviado',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
};

@Component({
  selector: 'app-mis-pedidos',
  imports: [RouterLink, DatePipe],
  templateUrl: './mis-pedidos.html',
  styleUrl: './mis-pedidos.scss',
})
export class MisPedidosComponent implements OnInit {
  private api = inject(OrdersService);
  private auth = inject(AuthService);
  private router = inject(Router);

  readonly fmt = formatMoney;
  readonly labels = STATUS_LABELS;

  orders = signal<MyOrder[]>([]);
  loading = signal(true);
  error = signal('');

  ngOnInit() {
    // Sin sesión de cliente no hay pedidos que mostrar
    if (!this.auth.isLoggedIn()) {
      this.router.navigateByUrl('/cuenta');
      return;
    }

    this.api.myOrders().subscribe({
      next: list => {
        this.orders.set(list);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        if (err.status === 401) {
          this.auth.logout();
          this.router.navigateByUrl('/cuenta');
          return;
        }
        this.error.set('No pudimos cargar tus pedidos. Intentá de nuevo.');
      },
    });
  }
}
