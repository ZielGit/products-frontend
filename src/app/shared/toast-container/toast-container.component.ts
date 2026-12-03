import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="toast-stack" aria-live="polite">
      @for (toast of toasts.toasts(); track toast.id) {
        <div class="alert alert-{{ toast.type }} shadow-sm d-flex align-items-start mb-2" role="alert">
          <span class="flex-grow-1">{{ toast.message }}</span>
          <button type="button" class="close ml-3" aria-label="Cerrar" (click)="toasts.dismiss(toast.id)">
            <span aria-hidden="true">&times;</span>
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    .toast-stack {
      position: fixed;
      top: 4.5rem;
      right: 1rem;
      z-index: 1080;
      width: min(24rem, calc(100vw - 2rem));
    }
  `,
})
export class ToastContainerComponent {
  protected readonly toasts = inject(ToastService);
}
