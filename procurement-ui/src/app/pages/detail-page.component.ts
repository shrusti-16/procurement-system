import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService, errorMessage } from '../services/api.service';
import { ENTITIES, EntityConfig, Field } from '../entity-config';
import { StatusBadgeComponent } from '../shared/status-badge.component';

@Component({
  selector: 'app-detail-page',
  imports: [RouterLink, StatusBadgeComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="m-0">{{ cfg.singular }} Details</h3>
      <div>
        <a class="btn btn-secondary me-2" [routerLink]="cfg.basePath">Back</a>
        <a class="btn btn-primary" [routerLink]="[cfg.basePath, id, 'edit']">Edit</a>
      </div>
    </div>
    @if (message()) { <div class="alert alert-success">{{ message() }}</div> }
    @if (error()) { <div class="alert alert-danger">{{ error() }}</div> }
    @if (record(); as r) {
      <div class="card">
        <div class="card-body">
          <dl class="row mb-0">
            @for (f of cfg.fields; track f.key) {
              <dt class="col-sm-3">{{ f.label }}</dt>
              <dd class="col-sm-9">
                @if (f.key === 'status') {
                  <app-status-badge [status]="r[f.key]" />
                } @else {
                  {{ display(r, f) }}
                }
              </dd>
            }
          </dl>
        </div>
      </div>
      @if (cfg.statuses) {
        <div class="card mt-3">
          <div class="card-body">
            <h5>Update status</h5>
            <div class="d-flex gap-2">
              <select class="form-select w-auto" (change)="newStatus.set($any($event.target).value)">
                @for (s of cfg.statuses; track s) {
                  <option [value]="s" [selected]="s === r.status">{{ s }}</option>
                }
              </select>
              <button class="btn btn-warning" (click)="changeStatus()">Update status</button>
            </div>
          </div>
        </div>
      }
      <div class="mt-3 d-flex gap-2">
        @if (cfg.resource === 'suppliers') {
          <a class="btn btn-outline-success" target="_blank" rel="noopener" [href]="mapsUrl(r)">View on Google Maps</a>
        }
        <button class="btn btn-outline-dark" (click)="print()">Print / Save as PDF</button>
      </div>
      @if (cfg.resource === 'requisitions') {
        <a class="btn btn-outline-primary mt-3" routerLink="/compare" [queryParams]="{ requisitionId: id }">
          Compare quotations
        </a>
      }
    }
  `,
})
export class DetailPageComponent {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);

  cfg: EntityConfig = ENTITIES[this.route.snapshot.data['entity']];
  id = this.route.snapshot.paramMap.get('id') ?? '';
  record = signal<any>(null);
  newStatus = signal('');
  error = signal('');
  message = signal('');

  constructor() {
    this.api.getById<any>(this.cfg.resource, this.id).subscribe({
      next: (rec) => {
        this.record.set(rec);
        this.newStatus.set(rec.status);
      },
      error: (e) => this.error.set(errorMessage(e)),
    });
  }

  display(r: any, f: Field): string {
    const v = r[f.key];
    if (v === null || v === undefined || v === '') return '—';
    if (f.lookup) return v[f.lookup.labelKey];
    if (f.type === 'checkbox') return v ? 'Yes' : 'No';
    return String(v);
  }

  mapsUrl(r: any): string {
    const q = [r.address, r.city].filter(Boolean).join(', ');
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  }

  print(): void {
    window.print();
  }
  
  changeStatus(): void {
    const r = this.record();
    if (!r) return;
    this.api.update<any>(this.cfg.resource, this.id, { ...r, status: this.newStatus() }).subscribe({
      next: (updated) => {
        this.record.set(updated);
        this.error.set('');
        this.message.set('Status updated to ' + updated.status);
      },
      error: (e) => {
        this.message.set('');
        this.error.set(errorMessage(e));
      },
    });
  }
}