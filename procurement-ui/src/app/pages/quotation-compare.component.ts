import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService, errorMessage } from '../services/api.service';
import { StatusBadgeComponent } from '../shared/status-badge.component';

@Component({
  selector: 'app-quotation-compare',
  imports: [DecimalPipe, RouterLink, StatusBadgeComponent],
  template: `
    <h3 class="mb-3">Compare Quotations</h3>
    @if (message()) { <div class="alert alert-success">{{ message() }}</div> }
    @if (error()) { <div class="alert alert-danger">{{ error() }}</div> }
    <div class="mb-3" style="max-width: 420px">
      <label class="form-label">Requisition</label>
      <select class="form-select" (change)="choose($any($event.target).value)">
        <option value="">-- Select requisition --</option>
        @for (r of requisitions(); track r.requisitionId) {
          <option [value]="r.requisitionId" [selected]="'' + r.requisitionId === selected()">
            {{ r.requestNumber }} - {{ r.product?.productName }}
          </option>
        }
      </select>
    </div>
    @if (selected()) {
      <div class="table-responsive">
        <table class="table table-hover align-middle">
          <thead class="table-dark">
            <tr>
              <th>Quotation No.</th><th>Supplier</th><th>Amount</th>
              <th>Delivery Days</th><th>Valid Until</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (q of quotes(); track q.quotationId) {
              <tr [class.table-success]="q.quotedAmount === best()">
                <td>{{ q.quotationNumber }}</td>
                <td>{{ q.supplier.companyName }}</td>
                <td>
                  {{ q.quotedAmount | number: '1.2-2' }}
                  @if (q.quotedAmount === best()) { <span class="badge text-bg-success ms-1">Lowest</span> }
                </td>
                <td>
                  {{ q.deliveryDays ?? '—' }}
                  @if (q.deliveryDays === fastest()) { <span class="badge text-bg-info ms-1">Fastest</span> }
                </td>
                <td>{{ q.validityDate ?? '—' }}</td>
                <td><app-status-badge [status]="q.status" /></td>
                <td class="text-nowrap">
                  @if (q.status !== 'ACCEPTED') {
                    <button class="btn btn-sm btn-outline-success me-1" (click)="accept(q)">Accept</button>
                  }
                  <a class="btn btn-sm btn-success" routerLink="/purchase-orders/new"
                    [queryParams]="{ supplier: q.supplier.supplierId, requisition: q.requisition.requisitionId, totalAmount: q.quotedAmount }">
                    Create PO
                  </a>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="7" class="text-center text-muted">No quotations for this requisition</td></tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
})
export class QuotationCompareComponent {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);

  requisitions = signal<any[]>([]);
  quotes = signal<any[]>([]);
  selected = signal('');
  error = signal('');
  message = signal('');

  best = computed(() => {
    const amounts = this.quotes().map((q) => q.quotedAmount);
    return amounts.length ? Math.min(...amounts) : null;
  });

  fastest = computed(() => {
    const days = this.quotes().map((q) => q.deliveryDays).filter((d) => d !== null && d !== undefined);
    return days.length ? Math.min(...days) : null;
  });

  constructor() {
    this.api.getAll<any>('requisitions').subscribe({
      next: (r) => this.requisitions.set(r),
      error: (e) => this.error.set(errorMessage(e)),
    });
    const id = this.route.snapshot.queryParamMap.get('requisitionId');
    if (id) this.choose(id);
  }

  choose(id: string): void {
    this.selected.set(id);
    this.message.set('');
    if (!id) {
      this.quotes.set([]);
      return;
    }
    this.api.getAll<any>('quotations?requisitionId=' + id).subscribe({
      next: (q) => this.quotes.set(q),
      error: (e) => this.error.set(errorMessage(e)),
    });
  }

  accept(q: any): void {
    this.api.update<any>('quotations', q.quotationId, { ...q, status: 'ACCEPTED' }).subscribe({
      next: () => {
        this.error.set('');
        this.message.set('Quotation ' + q.quotationNumber + ' accepted');
        this.choose(this.selected());
      },
      error: (e) => this.error.set(errorMessage(e)),
    });
  }
}