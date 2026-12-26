import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from './config';
import { Product } from './product.model';
import { AuthService } from './services/auth.service';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductInput {
  name: string;
  short: string;
  desc: string;
  price: number;
  cat: string;
  imageUrl?: string;
  icon?: string;
  tag?: string;
  active?: boolean;
  stock: number;
  customizable?: boolean;
  saleMode: 'stock' | 'bajo_pedido';
  packSize: number;
  colors: ProductColor[];
}

export interface OrderInput {
  customer: { name: string; country: string; contact: string };
  items: { productId: string; color: string; qty: number }[];
}

export interface AdminOrder {
  _id: string;
  orderNumber: string;
  customerName: string;
  country: string;
  contact: string;
  items: { name: string; color: string; qty: number; price: number; subtotal: number }[];
  total: number;
  currency: string;
  status: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  // Todas las rutas de admin llevan el token en el encabezado
  private get headers(): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${this.auth.token ?? ''}` });
  }

  // Productos
  listProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${API_URL}/products/admin/all`, { headers: this.headers });
  }

  createProduct(data: ProductInput): Observable<Product> {
    return this.http.post<Product>(`${API_URL}/products`, data, { headers: this.headers });
  }

  updateProduct(id: string, data: Partial<ProductInput>): Observable<Product> {
    return this.http.patch<Product>(`${API_URL}/products/${id}`, data, { headers: this.headers });
  }

  deleteProduct(id: string): Observable<{ deleted: boolean }> {
    return this.http.delete<{ deleted: boolean }>(`${API_URL}/products/${id}`, { headers: this.headers });
  }

  // Pedido manual (WhatsApp, redes, en persona). Usa el mismo endpoint que la tienda:
  // el backend recalcula precios y valida productos y colores
  createOrder(data: OrderInput): Observable<{ orderNumber: string; total: number; currency: string; status: string }> {
    return this.http.post<{ orderNumber: string; total: number; currency: string; status: string }>(
      `${API_URL}/orders`,
      data,
      { headers: this.headers },
    );
  }

  // Pedidos
  listOrders(): Observable<AdminOrder[]> {
    return this.http.get<AdminOrder[]>(`${API_URL}/orders`, { headers: this.headers });
  }

  updateOrderStatus(id: string, status: string): Observable<AdminOrder> {
    return this.http.patch<AdminOrder>(`${API_URL}/orders/${id}/status`, { status }, { headers: this.headers });
  }
}