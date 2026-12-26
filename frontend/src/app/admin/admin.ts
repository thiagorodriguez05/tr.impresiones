import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AdminOrder, AdminService, OrderInput, ProductInput } from '../core/admin.service';
import { Product } from '../core/product.model';
import { AuthService } from '../core/services/auth.service';
import { formatMoney } from '../core/utils';

export const ORDER_STATUSES = [
  'pendiente',
  'pagado',
  'confirmado',
  'en_produccion',
  'enviado',
  'entregado',
  'cancelado',
];

const EMPTY_FORM: ProductInput = {
  name: '',
  short: '',
  desc: '',
  price: 0,
  cat: 'figuras',
  imageUrl: '',
  tag: '',
  active: true,
  stock: 0,
  customizable: false,
  saleMode: 'stock',
  packSize: 1,
  colors: [{ name: 'Naranja', hex: '#ff7a1a' }],
};

interface OrderLine {
  productId: string;
  color: string;
  qty: number;
}

function emptyOrder() {
  return {
    customer: { name: '', country: '', contact: '' },
    lines: [{ productId: '', color: '', qty: 1 }] as OrderLine[],
  };
}

@Component({
  selector: 'app-admin',
  imports: [FormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.scss',
})
export class AdminComponent implements OnInit {
  private api = inject(AdminService);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  readonly statuses = ORDER_STATUSES;
  readonly statusLabels: Record<string, string> = {
    pendiente: 'Pendiente',
    pagado: 'Pagado',
    confirmado: 'Confirmado',
    en_produccion: 'En producción',
    enviado: 'Enviado',
    entregado: 'Entregado',
    cancelado: 'Cancelado',
  };
  readonly fmt = formatMoney;
  readonly adminName = computed(() => this.auth.user()?.name ?? 'Admin');

  tab = signal<'productos' | 'pedidos'>('productos');
  message = signal('');
  error = signal('');

  // Productos
  products = signal<Product[]>([]);
  search = '';
  editingId = signal<string | null>(null);
  showForm = signal(false);
  saving = signal(false);
  form: ProductInput = structuredClone(EMPTY_FORM);

  filteredProducts = computed(() => {
    const q = this.search.trim().toLowerCase();
    return q
      ? this.products().filter(p => p.name.toLowerCase().includes(q))
      : this.products();
  });

  // Pedidos
  orders = signal<AdminOrder[]>([]);
  savingOrder = signal<string | null>(null);

  // Pedido manual (WhatsApp, redes, en persona)
  showOrderModal = signal(false);
  savingNewOrder = signal(false);
  orderError = signal('');
  newOrder = emptyOrder();

  // Solo productos visibles en la tienda se pueden elegir para un pedido nuevo
  activeProducts = computed(() => this.products().filter(p => p.active));

  ngOnInit() {
    this.loadProducts();

    // La pestaña viene de la URL (?tab=pedidos). Al cambiarla desde el layout, se vuelve a leer
    this.route.queryParamMap.subscribe(params => {
      const t = params.get('tab') === 'pedidos' ? 'pedidos' : 'productos';
      this.tab.set(t);
      if (t === 'pedidos') this.loadOrders();
    });
  }

  // ---------- Productos ----------

  loadProducts() {
    this.api.listProducts().subscribe({
      next: list => this.products.set(list),
      error: err => this.handleError(err),
    });
  }

  openNew() {
    this.editingId.set(null);
    this.form = structuredClone(EMPTY_FORM);
    this.showForm.set(true);
  }

  openEdit(p: Product) {
    this.editingId.set(p._id);
    this.form = {
      name: p.name,
      short: p.short,
      desc: p.desc,
      price: p.price,
      cat: p.cat,
      imageUrl: p.imageUrl ?? '',
      tag: p.tag ?? '',
      active: p.active,
      stock: p.stock,
      customizable: p.customizable,
      saleMode: p.saleMode as 'stock' | 'bajo_pedido',
      packSize: p.packSize,
      colors: p.colors.map(c => ({ ...c })),
    };
    this.showForm.set(true);
  }

  closeForm() {
    this.showForm.set(false);
    this.editingId.set(null);
  }

  addColor() {
    this.form.colors.push({ name: '', hex: '#ff7a1a' });
  }

  removeColor(i: number) {
    if (this.form.colors.length > 1) this.form.colors.splice(i, 1);
  }

  saveProduct() {
    this.error.set('');
    const data: ProductInput = {
      ...this.form,
      price: Number(this.form.price),
      stock: Number(this.form.stock),
      packSize: Number(this.form.packSize),
      short: this.form.short || this.form.desc.split('\n')[0].slice(0, 140),
    };

    if (!data.name.trim()) {
      this.error.set('Falta el nombre del producto.');
      return;
    }
    if (!data.colors.every(c => c.name.trim())) {
      this.error.set('Cada color necesita un nombre.');
      return;
    }

    this.saving.set(true);
    const id = this.editingId();
    const request = id ? this.api.updateProduct(id, data) : this.api.createProduct(data);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeForm();
        this.flash(id ? 'Producto actualizado' : 'Producto creado');
        this.loadProducts();
      },
      error: err => {
        this.saving.set(false);
        this.handleError(err);
      },
    });
  }

  toggleActive(p: Product) {
    this.api.updateProduct(p._id, { active: !p.active }).subscribe({
      next: () => {
        this.flash(p.active ? 'Producto ocultado' : 'Producto visible en la tienda');
        this.loadProducts();
      },
      error: err => this.handleError(err),
    });
  }

  updateStock(p: Product, value: string) {
    const stock = Math.max(0, Math.floor(Number(value)));
    if (Number.isNaN(stock) || stock === p.stock) return;
    this.api.updateProduct(p._id, { stock }).subscribe({
      next: () => {
        this.flash('Stock actualizado');
        this.loadProducts();
      },
      error: err => this.handleError(err),
    });
  }

  deleteProduct(p: Product) {
    if (!confirm(`¿Eliminar "${p.name}"? Los pedidos viejos no se borran.`)) return;
    this.api.deleteProduct(p._id).subscribe({
      next: () => {
        this.flash('Producto eliminado');
        this.loadProducts();
      },
      error: err => this.handleError(err),
    });
  }

  // ---------- Pedidos ----------

  loadOrders() {
    this.api.listOrders().subscribe({
      next: list => this.orders.set(list),
      error: err => this.handleError(err),
    });
  }

  changeStatus(o: AdminOrder, status: string) {
    if (status === o.status) return;
    this.savingOrder.set(o._id);
    this.api.updateOrderStatus(o._id, status).subscribe({
      next: updated => {
        this.savingOrder.set(null);
        this.orders.update(list =>
          list.map(x => (x._id === o._id ? { ...x, status: updated.status } : x)),
        );
        this.flash(`Pedido ${o.orderNumber}: ${this.statusLabels[status] ?? status}`);
      },
      error: err => {
        this.savingOrder.set(null);
        this.handleError(err);
      },
    });
  }

  // ---------- Pedido manual ----------

  openNewOrder() {
    this.orderError.set('');
    this.newOrder = emptyOrder();
    this.showOrderModal.set(true);
  }

  closeOrderModal() {
    this.showOrderModal.set(false);
  }

  colorsOf(productId: string) {
    return this.products().find(p => p._id === productId)?.colors ?? [];
  }

  // Al cambiar de producto, el color vuelve al primero de ese producto
  onProductPick(line: OrderLine, productId: string) {
    line.productId = productId;
    line.color = this.colorsOf(productId)[0]?.name ?? '';
  }

  addOrderLine() {
    this.newOrder.lines.push({ productId: '', color: '', qty: 1 });
  }

  removeOrderLine(i: number) {
    if (this.newOrder.lines.length > 1) this.newOrder.lines.splice(i, 1);
  }

  // Vista previa del total. El backend lo recalcula con los precios reales
  orderTotal(): number {
    return this.newOrder.lines.reduce((sum, line) => {
      const price = this.products().find(p => p._id === line.productId)?.price ?? 0;
      return sum + price * (Number(line.qty) || 0);
    }, 0);
  }

  saveOrder() {
    this.orderError.set('');
    const { customer, lines } = this.newOrder;

    if (!customer.name.trim() || !customer.country.trim() || !customer.contact.trim()) {
      this.orderError.set('Completa nombre, país y contacto del cliente.');
      return;
    }
    if (lines.some(l => !l.productId || !l.color || !(Number(l.qty) >= 1))) {
      this.orderError.set('Revisa los productos: cada línea necesita producto, color y cantidad.');
      return;
    }

    const payload: OrderInput = {
      customer: {
        name: customer.name.trim(),
        country: customer.country.trim(),
        contact: customer.contact.trim(),
      },
      items: lines.map(l => ({
        productId: l.productId,
        color: l.color,
        qty: Math.floor(Number(l.qty)),
      })),
    };

    this.savingNewOrder.set(true);
    this.api.createOrder(payload).subscribe({
      next: created => {
        this.savingNewOrder.set(false);
        this.showOrderModal.set(false);
        this.flash(`Pedido ${created.orderNumber} creado`);
        this.loadOrders();
      },
      error: (err: HttpErrorResponse) => {
        this.savingNewOrder.set(false);
        if (err.status === 401 || err.status === 403) {
          this.handleError(err);
          return;
        }
        // class-validator puede devolver un arreglo de mensajes
        const msg = err.error?.message;
        this.orderError.set(
          Array.isArray(msg) ? msg.join(' ') : (msg ?? 'No se pudo crear el pedido.'),
        );
      },
    });
  }

  // ---------- Sesión ----------

  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/admin/login');
  }

  // ---------- Utilidades ----------

  private flash(msg: string) {
    this.message.set(msg);
    if (msg) setTimeout(() => this.message.set(''), 2500);
  }

  private handleError(err: HttpErrorResponse) {
    if (err.status === 401 || err.status === 403) {
      this.auth.logout();
      this.router.navigateByUrl('/admin/login');
      return;
    }
    this.error.set(err.error?.message ?? 'No se pudo completar la acción. Revisa la conexión.');
  }
}
