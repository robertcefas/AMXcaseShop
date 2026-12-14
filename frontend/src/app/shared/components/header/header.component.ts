import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { CheckoutService } from '../../../core/services/checkout.service';
import { lerPayloadJwt } from '../../../core/utils/jwt';
import { IconComponent } from '../icon/icon.component';

interface NavItem {
  label: string;
  path: string;
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, FormsModule, IconComponent],
  template: `
    <header class="top">
      <div class="wrap">
        <button class="icon-btn m-only" type="button" aria-label="Abrir menu" (click)="drawerAberto.set(true)">
          <app-icon name="menu" />
        </button>

        <a routerLink="/home" class="logo" aria-label="AMX Case — início">
          <img src="assets/logo/amx-case-logo.webp" alt="AMX Case">
        </a>

        <nav class="main" aria-label="Menu principal">
          @for (item of nav; track item.path) {
            <a [routerLink]="item.path" routerLinkActive="on">
              {{ item.label }}
              @if (item.path === '/categorias') { <span class="caret">⌄</span> }
            </a>
          }
        </nav>

        <form class="search" role="search" (ngSubmit)="buscar()">
          <input type="search" name="q" maxlength="80" [(ngModel)]="termo" placeholder="Pesquisar produtos..." aria-label="Pesquisar produtos">
          <button type="submit" aria-label="Buscar"><app-icon name="search" [size]="16" /></button>
        </form>

        <div class="right">
          @if (!auth.isAuthenticated()) {
            <a class="btn sm entrar" routerLink="/login">Entrar</a>
          } @else {
            <a class="btn sm ghost entrar" [routerLink]="admin() ? '/admin/estoque' : '/checkout'">{{ admin() ? 'Painel' : 'Olá, ' + primeiroNome() }}</a>
            <button type="button" class="sair" (click)="sair()">Sair</button>
          }
          <a class="icon-btn" [routerLink]="auth.isAuthenticated() ? (admin() ? '/admin/estoque' : '/checkout') : '/login'" aria-label="Minha conta" title="Minha conta">
            <app-icon name="user" [size]="26" />
          </a>
          <a class="icon-btn" routerLink="/carrinho" aria-label="Carrinho">
            <app-icon name="cart" [size]="26" />
            @if (cart.itemCount() > 0) {
              <span class="badge">{{ cart.itemCount() }}</span>
            }
          </a>
        </div>
      </div>
    </header>

    <div class="drawer" [class.on]="drawerAberto()" (click)="drawerAberto.set(false)">
      <nav (click)="$event.stopPropagation()" aria-label="Menu lateral">
        <div class="drawer-head">
          <img src="assets/logo/amx-case-logo.webp" alt="AMX Case">
          <button class="icon-btn" type="button" aria-label="Fechar menu" (click)="drawerAberto.set(false)">
            <app-icon name="close" />
          </button>
        </div>
        @for (item of drawerNav; track item.path) {
          <a [routerLink]="item.path" routerLinkActive="on">{{ item.label }}</a>
        }
        @if (!auth.isAuthenticated()) {
          <a routerLink="/login" routerLinkActive="on">Entrar</a>
        } @else {
          @if (admin()) { <a routerLink="/admin/estoque" routerLinkActive="on">Painel de estoque</a> }
          <a href="" (click)="$event.preventDefault(); sair()">Sair</a>
        }
      </nav>
    </div>
  `,
  styleUrl: './header.component.scss'
})
export class HeaderComponent {
  protected readonly cart = inject(CartService);
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);
  private readonly checkout = inject(CheckoutService);

  /** Perfil e nome lidos do token; o nome completo vem de /api/clientes/me quando disponível. */
  private readonly token = computed(() => (this.auth.isAuthenticated() ? lerPayloadJwt(this.auth.getToken()) : null));
  protected readonly admin = computed(() => this.token()?.role === 'ADMIN');
  protected readonly primeiroNome = computed(() => {
    const nome = this.checkout.cliente()?.nome ?? this.token()?.sub?.split('@')[0] ?? '';
    return nome.split(' ')[0];
  });

  protected readonly drawerAberto = signal(false);
  protected termo = '';

  protected readonly nav: NavItem[] = [
    { label: 'Início', path: '/home' },
    { label: 'Categorias', path: '/categorias' },
    { label: 'Promoções', path: '/promocoes' },
    { label: 'Assistência Técnica', path: '/assistencia' }
  ];

  protected readonly drawerNav: NavItem[] = [
    ...this.nav,
    { label: 'Finalizar Compra', path: '/checkout' }
  ];

  constructor() {
    // Fecha o menu lateral a cada navegação
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => this.drawerAberto.set(false));
  }

  protected sair(): void {
    this.checkout.sair();
    this.router.navigateByUrl('/home');
  }

  protected buscar(): void {
    const q = this.termo.trim();
    this.router.navigate(['/categorias'], { queryParams: q ? { q } : {} });
  }
}
