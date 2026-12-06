import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService, DashboardSummary, errorMessage } from '../services/api.service';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  template: `
    <h3 class="mb-3">Dashboard</h3>
    @if (error()) { <div class="alert alert-danger">{{ error() }}</div> }
    @if (data(); as d) {
      <div class="row g-3">
        @for (c of cards(d); track c.label) {
          <div class="col-md-3">
            <a [routerLink]="c.link" class="text-decoration-none">
              <div class="card h-100">
                <div class="card-body">
                  <div class="text-muted">{{ c.label }}</div>
                  <div [class]="'display-6 ' + (c.warn ? 'text-danger' : '')">{{ c.value }}</div>
                </div>
              </div>
            </a>
          </div>
        }
      </div>
    } @else if (!error()) {
      <div class="text-muted">Loading...</div>
    }
  `,
})
export class DashboardComponent {
  private api = inject(ApiService);
  data = signal<DashboardSummary | null>(null);
  error = signal('');

  constructor() {
    this.api.getDashboard().subscribe({
      next: (d) => this.data.set(d),
      error: (e) => this.error.set(errorMessage(e)),
    });
  }

  cards(d: DashboardSummary) {
    return [
      { label: 'Suppliers', value: d.totalSuppliers, link: '/suppliers', warn: false },
      { label: 'Products', value: d.totalProducts, link: '/products', warn: false },
      { label: 'Open requisitions', value: d.openRequisitions, link: '/requisitions', warn: false },
      { label: 'Quotations awaiting review', value: d.quotationsAwaitingReview, link: '/quotations', warn: false },
      { label: 'Open purchase orders', value: d.openPurchaseOrders, link: '/purchase-orders', warn: false },
      { label: 'Delayed orders', value: d.delayedOrders, link: '/purchase-orders', warn: d.delayedOrders > 0 },
      { label: 'Outstanding order value', value: Number(d.outstandingOrderValue).toFixed(2), link: '/purchase-orders', warn: false },
    ];
  }
}