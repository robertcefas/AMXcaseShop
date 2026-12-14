import { Component, inject } from '@angular/core';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  template: `<div class="toast" [class.on]="toast.visivel()" role="status" aria-live="polite">{{ toast.mensagem() }}</div>`,
  styles: [`
    .toast {
      position: fixed;
      left: 50%;
      bottom: 90px;
      transform: translate(-50%, 30px);
      background: #0d1b33;
      border: 1px solid var(--amx-blue);
      padding: 12px 20px;
      border-radius: var(--amx-radius-button);
      z-index: 100;
      opacity: 0;
      pointer-events: none;
      transition: .3s;
      box-shadow: 0 0 30px rgba(7, 139, 255, .5);
      font-size: 14px;
      white-space: nowrap;
    }
    .toast.on { opacity: 1; transform: translate(-50%, 0); }
    @media (max-width: 900px) { .toast { bottom: 96px; } }
  `]
})
export class ToastComponent {
  protected readonly toast = inject(ToastService);
}
