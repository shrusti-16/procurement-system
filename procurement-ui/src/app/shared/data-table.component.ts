import { Component, computed, input, output, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { StatusBadgeComponent } from './status-badge.component';

export interface Column {
  key: string;
  label: string;
  badge?: boolean;
  money?: boolean;
}

@Component({
  selector: 'app-data-table',
  imports: [RouterLink, DecimalPipe, StatusBadgeComponent],
  template: `
    <input
      class="form-control mb-3"
      placeholder="Search..."
      (input)="search.set($any($event.target).value)"
    />
    <div class="table-responsive">
      <table class="table table-striped table-hover align-middle">
        <thead class="table-dark">
          <tr>
            @for (c of columns(); track c.key) {
              <th role="button" (click)="sortBy(c.key)">
                {{ c.label }}
                @if (sortKey() === c.key) {
                  <span>{{ sortDir() === 'asc' ? '▲' : '▼' }}</span>
                }
              </th>
            }
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          @for (r of view(); track r[idKey()]) {
            <tr>
              @for (c of columns(); track c.key) {
                <td>
                  @if (c.badge) {
                    <app-status-badge [status]="value(r, c.key)" />
                  } @else if (c.money) {
                    {{ value(r, c.key) | number: '1.2-2' }}
                  } @else {
                    {{ value(r, c.key) }}
                  }
                </td>
              }
              <td class="text-nowrap">
                <a class="btn btn-sm btn-outline-primary me-1" [routerLink]="[basePath(), r[idKey()]]">View</a>
                <a class="btn btn-sm btn-outline-secondary me-1" [routerLink]="[basePath(), r[idKey()], 'edit']">Edit</a>
                <button class="btn btn-sm btn-outline-danger" (click)="remove.emit(r)">Delete</button>
              </td>
            </tr>
          } @empty {
            <tr>
              <td [attr.colspan]="columns().length + 1" class="text-center text-muted">No records found</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class DataTableComponent {
  columns = input.required<Column[]>();
  rows = input.required<any[]>();
  idKey = input.required<string>();
  basePath = input.required<string>();
  remove = output<any>();

  search = signal('');
  sortKey = signal('');
  sortDir = signal<'asc' | 'desc'>('asc');

  view = computed(() => {
    const term = this.search().toLowerCase();
    let data = this.rows().filter((r) =>
      this.columns().some((c) => String(this.value(r, c.key)).toLowerCase().includes(term)),
    );
    const key = this.sortKey();
    if (key) {
      const dir = this.sortDir() === 'asc' ? 1 : -1;
      data = [...data].sort((a, b) => {
        const x = this.value(a, key);
        const y = this.value(b, key);
        const cmp = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
        return cmp * dir;
      });
    }
    return data;
  });

  value(row: any, path: string): any {
    return path.split('.').reduce((o, k) => o?.[k], row) ?? '';
  }

  sortBy(key: string): void {
    if (this.sortKey() === key) {
      this.sortDir.set(this.sortDir() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortKey.set(key);
      this.sortDir.set('asc');
    }
  }
}