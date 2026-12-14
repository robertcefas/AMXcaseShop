import { Component, computed, inject, input, signal } from '@angular/core';
import { CartService } from '../../../core/services/cart.service';
import { Produto, percentualDesconto, precoAnterior, precoAtual } from '../../../core/models/produto';
import { MoedaPipe } from '../../pipes/moeda.pipe';
import { ToastService } from '../../services/toast.service';
import { ProductArtComponent } from '../product-art/product-art.component';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [MoedaPipe, ProductArtComponent],
  template: `
    @let p = produto();
    <article class="pcard">
      <div class="pimg">
        @if (desconto() > 0) {
          <span class="pill">{{ mostrarPercentual() ? '-' + desconto() + '%' : 'Oferta' }}</span>
        }
        <app-product-art class="art" [imagemUrl]="p.imagemUrl" [categoria]="p.categoriaSlug" [nome]="p.nome" />
      </div>
      <div class="pbody">
        <span class="pcat">{{ p.categoria }}</span>
        <h3 class="pname">{{ p.nome }}</h3>
        <div class="pprice">
          <b>{{ atual() | moeda }}</b>
          @if (anterior(); as antes) { <s>{{ antes | moeda }}</s> }
        </div>
        <span class="pinst">ou 3x de {{ atual() / 3 | moeda }} sem juros</span>
        <button class="btn sm padd" type="button" [disabled]="adicionando() || semEstoque()" (click)="adicionar()">
          {{ semEstoque() ? 'Esgotado' : adicionando() ? 'Adicionando...' : 'Adicionar ao carrinho' }}
        </button>
      </div>
    </article>
  `,
  styles: [`
    :host { display: block; }
    .pcard {
      position: relative;
      display: flex;
      flex-direction: column;
      height: 100%;
      border-radius: var(--amx-radius-card);
      background: var(--card);
      border: 1px solid var(--line);
      overflow: hidden;
      transition: .25s;
    }
    .pcard:hover { border-color: var(--amx-blue); transform: translateY(-4px); box-shadow: 0 8px 34px rgba(7, 139, 255, .28); }
    .pimg {
      position: relative;
      aspect-ratio: 1 / 1;
      display: grid;
      place-items: center;
      background: radial-gradient(circle at 50% 45%, rgba(7, 139, 255, .42), rgba(6, 43, 99, .22) 55%, transparent 80%);
    }
    .art {
      width: 78%;
      height: 78%;
      margin-top: 8px;
      filter: drop-shadow(0 12px 16px rgba(0, 0, 0, .55));
      transition: transform .35s;
    }
    .pcard:hover .art { transform: scale(1.07) rotate(-2deg); }
    .pill {
      position: absolute;
      top: 10px;
      left: 10px;
      background: var(--amx-blue);
      font-size: 12px;
      font-weight: 700;
      padding: 3px 11px;
      border-radius: 6px;
      z-index: 2;
      font-family: var(--amx-font-heading);
    }
    .pbody { padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 4px; flex: 1; }
    .pcat { font-size: 11.5px; color: var(--amx-muted); text-transform: uppercase; letter-spacing: .08em; }
    .pname { font-family: var(--amx-font-body); font-size: 14.5px; font-weight: 500; line-height: 1.35; min-height: 39px; }
    .pprice { display: flex; align-items: baseline; gap: 8px; margin-top: auto; padding-top: 6px; flex-wrap: wrap; }
    .pprice b { font-size: 19px; font-family: var(--amx-font-heading); font-weight: 600; }
    .pprice s { font-size: 12.5px; color: #7f8aa0; }
    .pinst { font-size: 12px; color: var(--amx-muted); }
    .padd { margin-top: 12px; }

    @media (max-width: 900px) {
      .pbody { padding: 12px; }
      .pname { font-size: 13.5px; }
      .pprice b { font-size: 17px; }
      .padd { padding: 0 10px; font-size: 12.5px; white-space: normal; line-height: 1.15; }
    }
  `]
})
export class ProductCardComponent {
  private readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);

  readonly produto = input.required<Produto>();
  /** Na página de promoções o selo mostra "-30%"; nas demais, "Oferta". */
  readonly mostrarPercentual = input(false);

  protected readonly adicionando = signal(false);
  protected readonly atual = computed(() => precoAtual(this.produto()));
  protected readonly anterior = computed(() => precoAnterior(this.produto()));
  protected readonly desconto = computed(() => percentualDesconto(this.produto()));
  protected readonly semEstoque = computed(() => this.produto().estoqueTotal === 0);

  protected adicionar(): void {
    this.adicionando.set(true);
    this.cart.adicionarProduto(this.produto()).subscribe({
      next: () => {
        this.adicionando.set(false);
        this.toast.mostrar('Adicionado ao carrinho ✓');
      },
      error: (err: unknown) => {
        this.adicionando.set(false);
        this.toast.mostrar(err instanceof Error && !('status' in err) ? err.message : 'Não foi possível adicionar agora');
      }
    });
  }
}
