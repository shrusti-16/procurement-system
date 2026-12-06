import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  template: `<span [class]="'badge ' + color()">{{ status() }}</span>`,
})
export class StatusBadgeComponent {
  status = input.required<string>();

  color = computed(() => {
    switch (this.status()) {
      case 'ACTIVE':
      case 'APPROVED':
      case 'ACCEPTED':
      case 'DELIVERED':
        return 'text-bg-success';
      case 'SUBMITTED':
      case 'RECEIVED':
      case 'CREATED':
      case 'DRAFT':
        return 'text-bg-primary';
      case 'INACTIVE':
      case 'REJECTED':
      case 'CANCELLED':
        return 'text-bg-danger';
      default:
        return 'text-bg-secondary';
    }
  });
}