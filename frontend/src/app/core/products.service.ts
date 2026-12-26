import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from './config';
import { Product } from './product.model';

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private http = inject(HttpClient);

  // Catálogo público: 'todos' trae todos los activos; otra categoría filtra por ella
  getProducts(category = 'todos'): Observable<Product[]> {
    let params = new HttpParams();
    if (category !== 'todos') {
      params = params.set('category', category);
    }
    return this.http.get<Product[]>(`${API_URL}/products`, { params });
  }

  getProduct(id: string): Observable<Product> {
    return this.http.get<Product>(`${API_URL}/products/${id}`);
  }
}
