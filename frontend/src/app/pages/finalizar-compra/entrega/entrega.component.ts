import { Component, input, output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { OpcaoFrete, TipoFrete } from '../../../core/models/checkout';
import { MoedaPipe } from '../../../shared/pipes/moeda.pipe';
import { MascaraDirective } from '../../../shared/directives/mascara.directive';
import { mensagemCampo } from '../../../core/utils/validadores';

/** Etapa 2 — Endereço e entrega (opções e valores de POST /api/frete/calcular). */
@Component({
  selector: 'app-entrega',
  standalone: true,
  imports: [ReactiveFormsModule, MoedaPipe, MascaraDirective],
  template: `
    <h3>Endereço e Entrega</h3>
    <div [formGroup]="form()">
      <div class="row3">
        <div class="field">
          <label for="co-cep">CEP <i>*</i></label>
          <input id="co-cep" class="input" appMascara="cep" formControlName="cep" placeholder="00000-000" inputmode="numeric"
                 (blur)="cepInformado.emit(form().get('cep')?.value ?? '')"
                 (keyup.enter)="cepInformado.emit(form().get('cep')?.value ?? '')">
          @if (erro('cep'); as e) { <small class="err">{{ e }}</small> }
        </div>
        <div class="field span2">
          <label for="co-rua">Rua <i>{{ retirada() ? '' : '*' }}</i></label>
          <input id="co-rua" class="input" maxlength="150" formControlName="rua" placeholder="Rua / Avenida" autocomplete="address-line1">
          @if (erro('rua'); as e) { <small class="err">{{ e }}</small> }
        </div>
      </div>
      <div class="row3">
        <div class="field">
          <label for="co-num">Número <i>{{ retirada() ? '' : '*' }}</i></label>
          <input id="co-num" class="input" appMascara="numeroEndereco" placeholder="Ex.: 120 ou S/N" formControlName="numero">
          @if (erro('numero'); as e) { <small class="err">{{ e }}</small> }
        </div>
        <div class="field">
          <label for="co-bairro">Bairro <i>{{ retirada() ? '' : '*' }}</i></label>
          <input id="co-bairro" class="input" appMascara="nome" maxlength="100" formControlName="bairro">
          @if (erro('bairro'); as e) { <small class="err">{{ e }}</small> }
        </div>
        <div class="field">
          <label for="co-cidade">Cidade/UF <i>{{ retirada() ? '' : '*' }}</i></label>
          <input id="co-cidade" class="input" appMascara="cidadeUf" maxlength="60" formControlName="cidade" placeholder="Salvador/BA">
          @if (erro('cidade'); as e) { <small class="err">{{ e }}</small> }
        </div>
      </div>
    </div>

    @if (foraDaArea()) {
      <p class="aviso">Entregamos apenas em Salvador e Região Metropolitana. Para este CEP, escolha <b>Retirar na loja</b>.</p>
    } @else {
      <p class="hint area">Entregamos em Salvador e Região Metropolitana.</p>
    }
    @if (opcoes().length) {
      <div class="stack" style="margin-top:6px">
        @for (o of opcoes(); track o.tipo) {
          <label class="opt">
            <input type="radio" name="ship" [checked]="selecionado() === o.tipo" (change)="escolher.emit(o)">
            <span><b>{{ nome(o) }}</b><small>{{ prazo(o) }}</small></span>
            <span class="pr">{{ o.valor ? (o.valor | moeda) : 'Grátis' }}</span>
          </label>
        }
      </div>
    } @else {
      <p class="hint">Informe o CEP para ver as opções de entrega.</p>
    }
  `,
  styles: [`
    h3 { font-size: 18px; margin-bottom: 18px; }
    .span2 { grid-column: span 2; }
    .hint { color: var(--amx-muted); font-size: 13.5px; }
    .hint.area { font-size: 12.5px; margin: 4px 0 8px; }
    .aviso { font-size: 13px; color: #ffc94d; background: rgba(255,201,77,.08); border: 1px solid rgba(255,201,77,.3); border-radius: 12px; padding: 10px 12px; margin: 6px 0 10px; }
    @media (max-width: 900px) { .span2 { grid-column: auto; } }
  `]
})
export class EntregaComponent {
  readonly form = input.required<FormGroup>();
  readonly opcoes = input<OpcaoFrete[]>([]);
  readonly selecionado = input<TipoFrete | null>(null);
  readonly retirada = input(false);
  readonly foraDaArea = input(false);
  readonly cepInformado = output<string>();
  readonly escolher = output<OpcaoFrete>();

  protected erro(campo: string): string {
    return mensagemCampo(this.form().get(campo));
  }

  protected nome(o: OpcaoFrete): string {
    return o.tipo === 'RETIRADA' ? 'Retirar na loja' : o.tipo === 'SEDEX' ? 'Sedex' : 'PAC';
  }

  protected prazo(o: OpcaoFrete): string {
    return o.prazoDias ? `até ${o.prazoDias} dias úteis` : 'Pronto em 2h';
  }
}
