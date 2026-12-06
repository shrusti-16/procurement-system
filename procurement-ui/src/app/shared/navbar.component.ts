import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand navbar-dark bg-dark px-3">
      <a class="navbar-brand" routerLink="/dashboard">Procurement System</a>
      <div class="navbar-nav">
        @for (l of links; track l.path) {
          <a class="nav-link" [routerLink]="l.path" routerLinkActive="active">{{ l.label }}</a>
        }
      </div>
    </nav>
  `,
})
export class NavbarComponent {
  links = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/suppliers', label: 'Suppliers' },
    { path: '/products', label: 'Products' },
    { path: '/requisitions', label: 'Requisitions' },
    { path: '/quotations', label: 'Quotations' },
    { path: '/purchase-orders', label: 'Purchase Orders' },
  ];
}