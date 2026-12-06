import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface DashboardSummary {
  totalSuppliers: number;
  totalProducts: number;
  openRequisitions: number;
  quotationsAwaitingReview: number;
  openPurchaseOrders: number;
  delayedOrders: number;
  outstandingOrderValue: number;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = 'http://localhost:8080/api';

  getAll<T>(resource: string): Observable<T[]> {
    return this.http.get<T[]>(`${this.base}/${resource}`);
  }

  getById<T>(resource: string, id: string | number): Observable<T> {
    return this.http.get<T>(`${this.base}/${resource}/${id}`);
  }

  create<T>(resource: string, body: unknown): Observable<T> {
    return this.http.post<T>(`${this.base}/${resource}`, body);
  }

  update<T>(resource: string, id: string | number, body: unknown): Observable<T> {
    return this.http.put<T>(`${this.base}/${resource}/${id}`, body);
  }

  remove(resource: string, id: string | number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${resource}/${id}`);
  }

  getDashboard(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.base}/dashboard`);
  }
}

export function errorMessage(err: any): string {
  if (err?.status === 0) {
    return 'Cannot reach the server. Check that the backend is running on port 8080.';
  }
  const body = err?.error;
  if (body?.fieldErrors) {
    return Object.values(body.fieldErrors as Record<string, string>).join('; ');
  }
  return body?.message ?? 'Unexpected error. Please try again.';
}