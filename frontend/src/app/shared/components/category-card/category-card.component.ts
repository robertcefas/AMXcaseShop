import { Component, input } from '@angular/core';
import { Categoria } from '../../../core/models/categoria';
import { IconComponent } from '../icon/icon.component';
import { ProductArtComponent } from '../product-art/product-art.component';

/**
 * Cartão de categoria.
 * - variante "card" (padrão): bloco quadrado da página Categorias;
 * - variante "atalho": cartão horizontal da Home (ícone + descrição + seta);
 * - `maisOpcoes`: cartão "Muito mais!" com o sinal de +.
 */
@Component({
  selector: 'app-category-card',
  standalone: true,
  imports: [ProductArtComponent, IconComponent],
  template: `
    @if (variante() === 'atalho') {
      <div class="shortcut">
        <div class="th">
          <app-product-art [imagemUrl]="categoria()?.imagemUrl" [categoria]="categoria()?.slug" [nome]="categoria()?.nome ?? ''" />
        </div>
        <div>
          <h3>{{ categoria()?.nome }}</h3>
          <small>{{ categoria()?.descricao }}</small>
        </div>
        <span class="go"><app-icon name="chev" [size]="16" /></span>
      </div>
    } @else {
      <div class="cat" [class.on]="ativo()" [class.more]="maisOpcoes()">
        <div class="th">
          @if (maisOpcoes()) {
            <div class="plus"><app-icon name="plus" [size]="34" /></div>
          } @else {
            <app-product-art class="art" [imagemUrl]="categoria()?.imagemUrl" [categoria]="categoria()?.slug" [nome]="categoria()?.nome ?? ''" />
          }
        </div>
        <h3>{{ maisOpcoes() ? 'Muito mais!' : categoria()?.nome }}</h3>
      </div>
    }
  `,
  styles: [`
    :host { display: block; }

    /* ----- Cartão da página Categorias ----- */
    .cat {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      height: 100%;
      padding: 24px 12px 18px;
      border-radius: var(--amx-radius-card);
      background: var(--card);
      border: 1px solid var(--line);
      transition: .25s;
      text-align: center;
      box-shadow: inset 0 0 40px rgba(7, 139, 255, .08);
    }
    :host(:hover) .cat, .cat.on {
      border-color: var(--amx-blue);
      box-shadow: 0 0 30px rgba(7, 139, 255, .35), inset 0 0 40px rgba(7, 139, 255, .12);
      transform: translateY(-3px);
    }
    .cat .th {
      width: 100px;
      height: 100px;
      display: grid;
      place-items: center;
      background: radial-gradient(circle, rgba(7, 139, 255, .3), transparent 68%);
    }
    .cat .art { width: 88px; height: 88px; }
    .cat h3 { font-size: 16px; }
    .plus {
      width: 62px;
      height: 62px;
      border-radius: 16px;
      background: var(--amx-blue-deep);
      color: var(--amx-blue);
      display: grid;
      place-items: center;
      box-shadow: 0 0 28px rgba(7, 139, 255, .5);
      border: 1px solid var(--amx-blue);
    }

    /* ----- Atalho da Home ----- */
    .shortcut {
      display: flex;
      align-items: center;
      gap: 14px;
      height: 100%;
      padding: 14px 16px;
      border-radius: var(--amx-radius-card);
      background: var(--card);
      border: 1px solid var(--line);
      transition: .25s;
      box-shadow: inset 0 0 30px rgba(7, 139, 255, .07);
    }
    :host(:hover) .shortcut { border-color: var(--amx-blue); transform: translateY(-3px); box-shadow: 0 0 28px rgba(7, 139, 255, .3); }
    .shortcut .th {
      width: 58px;
      height: 58px;
      flex: none;
      border-radius: 12px;
      background: radial-gradient(circle at 50% 40%, rgba(7, 139, 255, .25), transparent 70%);
      display: grid;
      place-items: center;
      padding: 4px;
    }
    .shortcut h3 { font-size: 16px; }
    .shortcut small { color: var(--amx-muted); font-size: 12.5px; }
    .go {
      margin-left: auto;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      background: var(--amx-blue-deep);
      display: grid;
      place-items: center;
      color: var(--amx-blue);
      flex: none;
    }

    @media (max-width: 900px) {
      .shortcut { padding: 10px 12px; gap: 10px; }
      .shortcut .go { display: none; }
      .shortcut .th { width: 46px; height: 46px; }
      .shortcut h3 { font-size: 14px; }
    }
  `]
})
export class CategoryCardComponent {
  readonly categoria = input<Categoria | null>(null);
  readonly variante = input<'card' | 'atalho'>('card');
  readonly ativo = input(false);
  readonly maisOpcoes = input(false);
}
