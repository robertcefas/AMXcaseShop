import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { Categoria } from '../../core/models/categoria';
import { Produto, percentualDesconto } from '../../core/models/produto';
import { CatalogoService } from '../../core/services/catalogo.service';
import { CategoryCardComponent } from '../../shared/components/category-card/category-card.component';
import { IconComponent, IconName } from '../../shared/components/icon/icon.component';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';

/** Categorias exibidas como atalho logo abaixo do hero (mesma ordem do protótipo). */
const ATALHOS = ['capinhas', 'peliculas', 'carregadores', 'acessorios'];

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, IconComponent, ProductCardComponent, CategoryCardComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {
  private readonly catalogo = inject(CatalogoService);

  protected readonly beneficios: { icon: IconName; titulo: string; texto: string }[] = [
    { icon: 'shield', titulo: 'Compra Segura', texto: 'Ambiente protegido' },
    { icon: 'truck', titulo: 'Entrega Rápida', texto: 'Para todo o Brasil' },
    { icon: 'headset', titulo: 'Suporte Especializado', texto: 'Conte com a gente' },
    { icon: 'wrench', titulo: 'Assistência Técnica', texto: 'Equipe especializada' }
  ];

  private readonly categorias = toSignal(
    this.catalogo.listarCategorias().pipe(catchError(() => of([] as Categoria[]))),
    { initialValue: [] as Categoria[] }
  );

  /** null = carregando; [] = erro ou vazio */
  private readonly produtos = toSignal(
    this.catalogo.listarProdutos().pipe(
      map((lista) => lista as Produto[] | null),
      catchError(() => of([] as Produto[]))
    ),
    { initialValue: null }
  );

  protected readonly carregando = computed(() => this.produtos() === null);

  protected readonly atalhos = computed(() => {
    const cats = this.categorias();
    const escolhidas = ATALHOS.map((slug) => cats.find((c) => c.slug === slug)).filter((c): c is Categoria => !!c);
    return escolhidas.length ? escolhidas : cats.slice(0, 4);
  });

  protected readonly destaques = computed(() => (this.produtos() ?? []).filter((p) => p.destaque).slice(0, 10));

  /** Maior desconto entre as capinhas em promoção (vem do banco). */
  protected readonly maiorDescontoCapinhas = computed(() =>
    Math.max(0, ...(this.produtos() ?? []).filter((p) => p.categoriaSlug === 'capinhas').map(percentualDesconto))
  );
}
