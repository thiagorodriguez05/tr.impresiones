import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from './config';
import { AuthService } from './services/auth.service';


export interface OrderInput {
  customer: {
    name: string;
    surname?: string;
    dni?: string;
    email?: string;
    phone?: string;
    country: string;
    contact: string;
  };

  shipping?: {
    method: 'envio' | 'retiro';
    province?: string;
    locality?: string;
    postalCode?: string;
    address?: string;
  };

  items: {
    productId: string;
    color: string;
    qty: number;
  }[];
}


export interface OrderResponse {
  orderNumber: string;
  total: number;
  currency: string;
  status: string;
  items: { name: string; color: string; qty: number; price: number; subtotal: number }[];
}

export interface MyOrder {
  _id: string;
  orderNumber: string;
  total: number;
  currency: string;
  status: string;
  createdAt: string;
  items: { name: string; color: string; qty: number; price: number; subtotal: number }[];
}

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  // Sin sesión, el header va vacío y el pedido queda como de invitado
  private authHeaders(): HttpHeaders {
    const token = this.auth.token;
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
  }

  // El backend recalcula precios. Si hay sesión de cliente, el pedido queda vinculado a su cuenta
  createOrder(data: OrderInput): Observable<OrderResponse> {
    return this.http.post<OrderResponse>(`${API_URL}/orders`, data, { headers: this.authHeaders() });
  }
    // Crea el pedido como "pendiente" y devuelve el link de Mercado Pago (initPoint)
  checkout(data: OrderInput): Observable<{ orderNumber: string; total: number; initPoint: string }> {
    return this.http.post<{ orderNumber: string; total: number; initPoint: string }>(
      `${API_URL}/orders/checkout`,
      data,
      { headers: this.authHeaders() },
    );
  }


  myOrders(): Observable<MyOrder[]> {
    return this.http.get<MyOrder[]>(`${API_URL}/orders/my-orders`, { headers: this.authHeaders() });
  }
}
