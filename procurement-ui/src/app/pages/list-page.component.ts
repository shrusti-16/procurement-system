import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService, errorMessage } from '../services/api.service';
import { ENTITIES, EntityConfig } from '../entity-config';
import { DataTableComponent } from '../shared/data-table.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';

@Component({
  selector: 'app-list-page',
  imports: [RouterLink, DataTableComponent, ConfirmDialogComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="m-0">{{ cfg.title }}</h3>
      <div>
        <button class="btn btn-outline-secondary me-2" (click)="exportCsv()">Export CSV</button>
        @if (cfg.resource === 'quotations') {
          <a class="btn btn-outline-primary me-2" routerLink="/compare">Compare quotations</a>
        }
        <a class="btn btn-primary" [routerLink]="[cfg.basePath, 'new']">+ Add {{ cfg.singular }}</a>
      </div>
    </div>
    @if (message()) { <div class="alert alert-success">{{ message() }}</div> }
    @if (error()) { <div class="alert alert-danger">{{ error() }}</div> }
    @if (loading()) {
      <div class="text-muted">Loading...</div>
    } @else {
      <app-data-table
        [columns]="cfg.columns"
        [rows]="rows()"
        [idKey]="cfg.idKey"
        [basePath]="cfg.basePath"
        (remove)="pending.set($event)"
      />
    }
    <app-confirm-dialog
      [open]="!!pending()"
      [message]="'Delete this ' + cfg.singular.toLowerCase() + '? This cannot be undone.'"
      (confirmed)="doDelete()"
      (cancelled)="pending.set(null)"
    />
  `,
})
export class ListPageComponent {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);

  cfg: EntityConfig = ENTITIES[this.route.snapshot.data['entity']];
  rows = signal<any[]>([]);
  loading = signal(true);
  error = signal('');
  message = signal('');
  pending = signal<any>(null);

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.getAll<any>(this.cfg.resource).subscribe({
      next: (data) => {
        this.rows.set(this.cfg.mapRow ? data.map(this.cfg.mapRow) : data);
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set(errorMessage(e));
        this.loading.set(false);
      },
    });
  }

  exportCsv(): void {
    const cols = this.cfg.columns;
    const val = (row: any, path: string) =>
      path.split('.').reduce((o: any, k: string) => o?.[k], row) ?? '';
    const lines = [cols.map((c) => '"' + c.label + '"').join(',')];
    for (const r of this.rows()) {
      lines.push(cols.map((c) => '"' + String(val(r, c.key)).replace(/"/g, '""') + '"').join(','));
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = this.cfg.resource + '.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
  
  doDelete(): void {
    const row = this.pending();
    this.pending.set(null);
    if (!row) return;
    this.api.remove(this.cfg.resource, row[this.cfg.idKey]).subscribe({
      next: () => {
        this.error.set('');
        this.message.set(this.cfg.singular + ' deleted successfully');
        this.load();
      },
      error: (e) => {
        this.message.set('');
        this.error.set(errorMessage(e));
      },
    });
  }
}