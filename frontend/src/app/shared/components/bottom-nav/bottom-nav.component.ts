import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { IconComponent, IconName } from '../icon/icon.component';

/** Barra de navegação inferior, visível apenas no mobile (≤ 900px). */
@Component({
  selector: 'app-bottom-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, IconComponent],
  template: `
    <nav class="bottom" aria-label="Navegação principal">
      @for (item of itens; track item.path) {
        <a [routerLink]="item.path" routerLinkActive="on">
          <app-icon [name]="item.icon" />
          {{ item.label }}
        </a>
      }
    </nav>
  `,
  styles: [`
    .bottom { display: none; }

    @media (max-width: 900px) {
      .bottom {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        position: fixed;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 60;
        background: rgba(6, 10, 18, .95);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        border-top: 1px solid var(--line);
        padding: 8px 4px calc(8px + env(safe-area-inset-bottom));
      }
      a {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 3px;
        font-size: 11px;
        color: var(--amx-muted);
        padding: 4px;
      }
      a.on { color: var(--amx-blue); }
      a.on app-icon { filter: drop-shadow(0 0 6px var(--amx-blue)); }
    }
  `]
})
export class BottomNavComponent {
  protected readonly itens: { label: string; path: string; icon: IconName }[] = [
    { label: 'Início', path: '/home', icon: 'home' },
    { label: 'Categorias', path: '/categorias', icon: 'grid' },
    { label: 'Promoções', path: '/promocoes', icon: 'flame' },
    { label: 'Assistência', path: '/assistencia', icon: 'tool' },
    { label: 'Conta', path: '/checkout', icon: 'user' }
  ];
}
