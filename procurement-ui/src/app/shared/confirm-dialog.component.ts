import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  template: `
    @if (open()) {
      <div class="modal d-block" tabindex="-1" style="background: rgba(0, 0, 0, 0.5)">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header"><h5 class="modal-title">Please confirm</h5></div>
            <div class="modal-body">{{ message() }}</div>
            <div class="modal-footer">
              <button class="btn btn-secondary" (click)="cancelled.emit()">Cancel</button>
              <button class="btn btn-danger" (click)="confirmed.emit()">Confirm</button>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmDialogComponent {
  open = input(false);
  message = input('');
  confirmed = output<void>();
  cancelled = output<void>();
}