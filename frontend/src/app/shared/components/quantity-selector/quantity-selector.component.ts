import { Component, input, model } from '@angular/core';
import { IconComponent } from '../icon/icon.component';

/**
 * Seletor de quantidade (− 1 +).
 * Uso: <app-quantity-selector [(quantidade)]="qtd" [max]="estoque" />
 */
@Component({
  selector: 'app-quantity-selector',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="qty">
      <button type="button" aria-label="Diminuir" [disabled]="disabled() || quantidade() <= min()" (click)="alterar(-1)">
        <app-icon name="minus" [size]="16" />
      </button>
      <span aria-live="polite">{{ quantidade() }}</span>
      <button type="button" aria-label="Aumentar" [disabled]="disabled() || (max() != null && quantidade() >= max()!)" (click)="alterar(1)">
        <app-icon name="plus" [size]="16" />
      </button>
    </div>
  `,
  styles: [`
    .qty {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      background: #0f1726;
      border-radius: var(--amx-radius-button);
      padding: 4px;
      border: 1px solid rgba(255, 255, 255, .08);
    }
    button { width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; transition: .2s; }
    button:hover:not(:disabled) { background: var(--amx-blue); }
    button:disabled { opacity: .35; cursor: not-allowed; }
    span { min-width: 30px; text-align: center; font-weight: 600; }
  `]
})
export class QuantitySelectorComponent {
  readonly quantidade = model<number>(1);
  readonly min = input<number>(1);
  readonly max = input<number | null>(null);
  readonly disabled = input<boolean>(false);

  protected alterar(delta: number): void {
    const novo = this.quantidade() + delta;
    const max = this.max();
    if (novo < this.min() || (max != null && novo > max)) return;
    this.quantidade.set(novo);
  }
}
