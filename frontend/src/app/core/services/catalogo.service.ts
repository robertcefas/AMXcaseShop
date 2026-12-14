import { Injectable, inject } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { Categoria } from '../models/categoria';
import { Produto, ProdutoDetalhe, ProdutoFiltro } from '../models/produto';
import { ApiService } from './api.service';

/** Catálogo público: categorias e produtos (Spring Boot → MySQL). */
@Injectable({ providedIn: 'root' })
export class CatalogoService {
  private readonly api = inject(ApiService);
  private categorias$?: Observable<Categoria[]>;

  /** GET /api/categorias (em cache durante a sessão). */
  listarCategorias(): Observable<Categoria[]> {
    this.categorias$ ??= this.api.get<Categoria[]>('/categorias').pipe(shareReplay(1));
    return this.categorias$;
  }

  /** GET /api/produtos?categoria=&q=&ordem= */
  listarProdutos(filtro: ProdutoFiltro = {}): Observable<Produto[]> {
    const params: Record<string, string> = {};
    if (filtro.categoria) params['categoria'] = filtro.categoria;
    if (filtro.q?.trim()) params['q'] = filtro.q.trim();
    if (filtro.ordem && filtro.ordem !== 'rel') params['ordem'] = filtro.ordem;
    return this.api.get<Produto[]>('/produtos', params);
  }

  /** GET /api/produtos/promocoes */
  listarPromocoes(): Observable<Produto[]> {
    return this.api.get<Produto[]>('/produtos/promocoes');
  }

  /** GET /api/produtos/{id} (inclui as variações de estoque) */
  buscarProduto(id: number): Observable<ProdutoDetalhe> {
    return this.api.get<ProdutoDetalhe>(`/produtos/${id}`);
  }
}
