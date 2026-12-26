
import { Routes } from '@angular/router';

// Páginas públicas
import { HomeComponent } from './home/home';
import { CatalogComponent } from './catalog/catalog';
import { CheckoutComponent } from './checkout/checkout';

// Cuenta de clientes
import { RegisterComponent } from './auth/register/register';
import { MisPedidosComponent } from './mis-pedidos/mis-pedidos';

// Administración
import { LoginComponent } from './admin/login/login';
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

  // Pedidos del cliente
  {
    path: 'mis-pedidos',
    component: MisPedidosComponent,
  },

  // Cuenta de clientes
  {
    path: 'cuenta',
    redirectTo: 'registro',
    pathMatch: 'full',
  },
// Login de clientes
{
  path: 'login',
  component: LoginComponent,
  data: { mode: 'customer' },
},

// Login del administrador
{
  path: 'admin/login',
  component: LoginComponent,
  data: { mode: 'admin' },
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
