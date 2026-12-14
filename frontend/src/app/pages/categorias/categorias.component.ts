import { Component, computed, inject } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { Categoria } from '../../core/models/categoria';
import { Produto, ProdutoFiltro } from '../../core/models/produto';
import { CatalogoService } from '../../core/services/catalogo.service';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';

type Ordem = NonNullable<ProdutoFiltro['ordem']>;

/** Resultado da busca: null enquanto carrega. */
interface Resultado {
  produtos: Produto[] | null;
  erro: boolean;
}

@Component({
  selector: 'app-categorias',
  standalone: true,
  imports: [FormsModule, ProductCardComponent, IconComponent],
  templateUrl: './categorias.component.html',
  styleUrl: './categorias.component.scss'
})
export class CategoriasComponent {
  private readonly catalogo = inject(CatalogoService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  /** Filtro atual, sempre lido da URL (?categoria=&q=&ordem=). */
  protected readonly filtro = toSignal(
    this.route.queryParamMap.pipe(
      map((p) => ({
        categoria: p.get('categoria') ?? '',
        q: p.get('q') ?? '',
        ordem: (['menor', 'maior'].includes(p.get('ordem') ?? '') ? p.get('ordem') : 'rel') as Ordem
      }))
    ),
    { initialValue: { categoria: '', q: '', ordem: 'rel' as Ordem } }
  );

  private readonly categorias = toSignal(
    this.catalogo.listarCategorias().pipe(catchError(() => of([] as Categoria[]))),
    { initialValue: [] as Categoria[] }
  );

  /** Todos os produtos (sem filtro), usados para saber quais categorias têm itens. */
  private readonly todos = toSignal(
    this.catalogo.listarProdutos().pipe(catchError(() => of([] as Produto[]))),
    { initialValue: [] as Produto[] }
  );

  private readonly resultado = toSignal(
    this.route.queryParamMap.pipe(
      switchMap((p) =>
        this.catalogo
          .listarProdutos({
            categoria: p.get('categoria') ?? undefined,
            q: p.get('q') ?? undefined,
            ordem: (p.get('ordem') as Ordem) ?? 'rel'
          })
          .pipe(
            map((produtos): Resultado => ({ produtos, erro: false })),
            catchError(() => of<Resultado>({ produtos: [], erro: true })),
            startWith<Resultado>({ produtos: null, erro: false })
          )
      )
    ),
    { initialValue: { produtos: null, erro: false } as Resultado }
  );

  protected readonly produtos = computed(() => this.resultado().produtos ?? []);
  protected readonly carregando = computed(() => this.resultado().produtos === null);
  protected readonly erro = computed(() => this.resultado().erro);

  /** Só exibe categorias que possuem produtos cadastrados. */
  protected readonly categoriasVisiveis = computed(() => {
    const comProdutos = new Set(this.todos().map((p) => p.categoriaSlug));
    const lista = this.categorias();
    return comProdutos.size ? lista.filter((c) => comProdutos.has(c.slug)) : lista;
  });

  protected termoBusca = '';

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((p) => (this.termoBusca = p.get('q') ?? ''));
  }

  protected selecionarCategoria(slug: string): void {
    // Igual ao protótipo: trocar de categoria limpa a busca
    this.navegar({ categoria: slug || null, q: null });
  }

  protected alterarOrdem(ordem: Ordem): void {
    this.navegar({ ordem: ordem === 'rel' ? null : ordem });
  }

  protected buscar(): void {
    this.navegar({ q: this.termoBusca.trim() || null, categoria: null });
  }

  private navegar(params: Record<string, string | null>): void {
    this.router.navigate([], { relativeTo: this.route, queryParams: params, queryParamsHandling: 'merge' });
  }
}
