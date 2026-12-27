import { Routes } from '@angular/router';

// Páginas públicas
import { HomeComponent } from './home/home';
import { CatalogComponent } from './catalog/catalog';
import { CheckoutComponent } from './checkout/checkout';

// Cuenta de clientes
import { RegisterComponent } from './auth/register/register';
import { MisPedidosComponent } from './mis-pedidos/mis-pedidos';

// Autenticación
import { LoginComponent } from './admin/login/login';

// Administración
import { AdminComponent } from './admin/admin';
import { AdminLayoutComponent } from './admin/admin-layout/admin-layout';

// Guards
import { authGuard } from './core/services/auth.guard';

export const routes: Routes = [
  // Página principal
  {
    path: '',
    component: HomeComponent,
  },

  // Catálogo
  {
    path: 'catalogo',
    component: CatalogComponent,
  },

  // Finalización de compra
  {
    path: 'checkout',
    component: CheckoutComponent,
  },

  // Registro de clientes
  {
    path: 'registro',
    component: RegisterComponent,
  },

  // Inicio de sesión único para clientes y administradores
  {
    path: 'login',
    component: LoginComponent,
  },

  // Compatibilidad con el antiguo acceso administrativo
  {
    path: 'admin/login',
    redirectTo: 'login',
    pathMatch: 'full',
  },

  // Pedidos del cliente
  {
    path: 'mis-pedidos',
    component: MisPedidosComponent,
  },

  // Redirección de cuenta
  {
    path: 'cuenta',
    redirectTo: 'login',
    pathMatch: 'full',
  },

  // Panel administrativo protegido
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        component: AdminComponent,
      },
    ],
  },

  // Ruta inexistente
  {
    path: '**',
    redirectTo: '',
  },
];