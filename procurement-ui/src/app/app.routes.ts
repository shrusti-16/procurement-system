import { Routes } from '@angular/router';
import { ENTITIES } from './entity-config';
import { DashboardComponent } from './pages/dashboard.component';
import { ListPageComponent } from './pages/list-page.component';
import { DetailPageComponent } from './pages/detail-page.component';
import { FormPageComponent } from './pages/form-page.component';
import { QuotationCompareComponent } from './pages/quotation-compare.component';

const crudRoutes: Routes = Object.keys(ENTITIES).flatMap((key) => [
  { path: key, component: ListPageComponent, data: { entity: key } },
  { path: key + '/new', component: FormPageComponent, data: { entity: key } },
  { path: key + '/:id/edit', component: FormPageComponent, data: { entity: key } },
  { path: key + '/:id', component: DetailPageComponent, data: { entity: key } },
]);

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'compare', component: QuotationCompareComponent },
  ...crudRoutes,
  { path: '**', redirectTo: 'dashboard' },
];