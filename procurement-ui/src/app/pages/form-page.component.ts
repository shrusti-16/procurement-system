import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService, errorMessage } from '../services/api.service';
import { ENTITIES, EntityConfig, Field } from '../entity-config';

@Component({
  selector: 'app-form-page',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h3 class="mb-3">{{ id ? 'Edit' : 'Add' }} {{ cfg.singular }}</h3>
    @if (error()) { <div class="alert alert-danger">{{ error() }}</div> }
    <form [formGroup]="form" (ngSubmit)="save()" novalidate>
      <div class="row">
        @for (f of cfg.fields; track f.key) {
          <div class="col-md-6 mb-3">
            @if (f.type === 'checkbox') {
              <div class="form-check">
                <input type="checkbox" class="form-check-input" [id]="f.key" [formControlName]="f.key" />
                <label class="form-check-label" [attr.for]="f.key">{{ f.label }}</label>
              </div>
            } @else {
              <label class="form-label" [attr.for]="f.key">
                {{ f.label }}
                @if (f.required) { <span class="text-danger">*</span> }
              </label>
              @switch (f.type) {
                @case ('textarea') {
                  <textarea class="form-control" rows="2" [id]="f.key" [formControlName]="f.key"
                    [class.is-invalid]="!!errorOf(f)"></textarea>
                }
                @case ('select') {
                  <select class="form-select" [id]="f.key" [formControlName]="f.key"
                    [class.is-invalid]="!!errorOf(f)">
                    <option value="">-- Select --</option>
                    @for (o of f.options ?? []; track o) {
                      <option [value]="o">{{ o }}</option>
                    }
                  </select>
                }
                @case ('lookup') {
                  <select class="form-select" [id]="f.key" [formControlName]="f.key"
                    [class.is-invalid]="!!errorOf(f)">
                    <option value="">-- Select --</option>
                    @for (o of lookups()[f.key] ?? []; track $index) {
                      <option [value]="o[f.lookup!.idKey]">{{ o[f.lookup!.labelKey] }}</option>
                    }
                  </select>
                }
                @default {
                  <input class="form-control" [id]="f.key" [type]="f.type" [formControlName]="f.key"
                    [attr.step]="f.type === 'number' ? 'any' : null" [class.is-invalid]="!!errorOf(f)" />
                }
              }
              @if (errorOf(f)) { <div class="text-danger small mt-1">{{ errorOf(f) }}</div> }
            }
          </div>
        }
      </div>
      <button type="submit" class="btn btn-primary me-2" [disabled]="saving()">Save</button>
      <a class="btn btn-secondary" [routerLink]="cfg.basePath">Cancel</a>
    </form>
  `,
})
export class FormPageComponent {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  cfg: EntityConfig = ENTITIES[this.route.snapshot.data['entity']];
  id = this.route.snapshot.paramMap.get('id');
  form: FormGroup;
  lookups = signal<Record<string, any[]>>({});
  error = signal('');
  saving = signal(false);

  constructor() {
    const group: Record<string, FormControl<any>> = {};
    for (const f of this.cfg.fields) {
      const validators: ValidatorFn[] = [];
      if (f.required) validators.push(Validators.required);
      if (f.maxLength) validators.push(Validators.maxLength(f.maxLength));
      if (f.min !== undefined) validators.push(Validators.min(f.min));
      if (f.email) validators.push(Validators.email);
      if (f.pattern) validators.push(Validators.pattern(f.pattern));
      group[f.key] = new FormControl<any>(f.type === 'checkbox' ? true : '', validators);
    }
    this.form = new FormGroup(group);

    for (const f of this.cfg.fields) {
      if (f.lookup) {
        this.api.getAll<any>(f.lookup.resource).subscribe({
          next: (list) => this.lookups.update((m) => ({ ...m, [f.key]: list })),
          error: (e) => this.error.set(errorMessage(e)),
        });
      }
    }

    if (this.id) {
      this.api.getById<any>(this.cfg.resource, this.id).subscribe({
        next: (rec) => this.form.patchValue(this.toFormValue(rec)),
        error: (e) => this.error.set(errorMessage(e)),
      });
    } else {
      this.form.patchValue(this.route.snapshot.queryParams);
    }
  }

  private toFormValue(rec: any): Record<string, any> {
    const v: Record<string, any> = {};
    for (const f of this.cfg.fields) {
      if (f.lookup) {
        v[f.key] = rec[f.key]?.[f.lookup.idKey] ?? '';
      } else {
        v[f.key] = rec[f.key] ?? (f.type === 'checkbox' ? false : '');
      }
    }
    return v;
  }

  errorOf(f: Field): string {
    const c = this.form.get(f.key);
    if (!c || !c.touched || !c.errors) return '';
    if (c.errors['required']) return f.label + ' is required';
    if (c.errors['maxlength']) return 'Maximum ' + f.maxLength + ' characters allowed';
    if (c.errors['min']) return 'Minimum value is ' + f.min;
    if (c.errors['email']) return 'Enter a valid email address';
    if (c.errors['pattern']) return f.patternMessage ?? 'Invalid format';
    return 'Invalid value';
  }

  private buildPayload(): any {
    const payload: any = {};
    for (const f of this.cfg.fields) {
      const val = this.form.value[f.key];
      if (f.lookup) {
        payload[f.key] = { [f.lookup.idKey]: Number(val) };
      } else if (f.type === 'number') {
        payload[f.key] = val === '' || val === null ? null : Number(val);
      } else if (f.type === 'checkbox') {
        payload[f.key] = !!val;
      } else {
        payload[f.key] = val === '' ? null : val;
      }
    }
    return payload;
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.error.set('');
    const payload = this.buildPayload();
    const request = this.id
      ? this.api.update<any>(this.cfg.resource, this.id, payload)
      : this.api.create<any>(this.cfg.resource, payload);
    request.subscribe({
      next: () => this.router.navigate([this.cfg.basePath]),
      error: (e) => {
        this.error.set(errorMessage(e));
        this.saving.set(false);
      },
    });
  }
}