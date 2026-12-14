import { Component, input } from '@angular/core';

/**
 * Indicador de etapas do checkout.
 * Uso: <app-stepper [etapas]="['Dados', 'Entrega', 'Pagamento']" [atual]="2" />
 * (`atual` começa em 1)
 */
@Component({
  selector: 'app-stepper',
  standalone: true,
  template: `
    <div class="stepper">
      @for (etapa of etapas(); track etapa; let i = $index; let ultimo = $last) {
        <div class="stp" [class.on]="atual() === i + 1" [class.done]="atual() > i + 1">
          <i>{{ atual() > i + 1 ? '✓' : i + 1 }}</i>
          <span>{{ etapa }}</span>
        </div>
        @if (!ultimo) {
          <div class="stline" [class.on]="atual() > i + 1"></div>
        }
      }
    </div>
  `,
  styles: [`
    .stepper { display: flex; align-items: center; max-width: 560px; margin: 8px 0 28px; }
    .stp {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      font-size: 12.5px;
      color: var(--amx-muted);
      position: relative;
      z-index: 1;
    }
    .stp i {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 2px solid #2a3a55;
      background: #070b14;
      display: grid;
      place-items: center;
      font-style: normal;
      font-weight: 600;
      transition: .3s;
    }
    .stp.on { color: #fff; }
    .stp.on i { background: var(--amx-blue); border-color: var(--amx-blue); box-shadow: 0 0 18px rgba(7, 139, 255, .7); }
    .stp.done i { border-color: var(--amx-blue); color: var(--amx-blue); }
    .stline { flex: 1; height: 2px; background: #2a3a55; margin: 0 8px 22px; }
    .stline.on { background: var(--amx-blue); }
    @media (max-width: 480px) { .stp span { font-size: 11px; } }
  `]
})
export class StepperComponent {
  readonly etapas = input<string[]>(['Dados', 'Entrega', 'Pagamento']);
  readonly atual = input<number>(1);
}
