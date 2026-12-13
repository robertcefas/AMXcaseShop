import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="amx-header">
      <a routerLink="/home">AMX Case</a>
      <nav>
        <a routerLink="/categorias">Categorias</a>
        <a routerLink="/promocoes">Promoções</a>
        <a routerLink="/assistencia">Assistência</a>
        <a routerLink="/carrinho">Carrinho</a>
        <a routerLink="/admin/estoque">Estoque</a>
      </nav>
    </header>
  `,
  styles: [`
    .amx-header { display: flex; justify-content: space-between; align-items: center; padding: 1rem 2rem; border-bottom: 1px solid #17243A; }
    nav { display: flex; gap: 1rem; }
    a { color: #FFFFFF; text-decoration: none; }
  `]
})
export class HeaderComponent {}
