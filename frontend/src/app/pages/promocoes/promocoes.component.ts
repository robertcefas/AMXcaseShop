import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { Produto, percentualDesconto, precoAtual } from '../../core/models/produto';
import { CatalogoService } from '../../core/services/catalogo.service';
import { MoedaPipe } from '../../shared/pipes/moeda.pipe';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { ArtTipo, ProductArtComponent } from '../../shared/components/product-art/product-art.component';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';

interface ArteSlide {
  tipo: ArtTipo;
  cor?: string;
  estilo: string;
}

interface Slide {
  titulo: string;
  destaque: string;
  cta: string;
  categoria: string;
  artes: ArteSlide[];
}

@Component({
  selector: 'app-promocoes',
  standalone: true,
  imports: [RouterLink, IconComponent, ProductArtComponent, ProductCardComponent],
  templateUrl: './promocoes.component.html',
  styleUrl: './promocoes.component.scss'
})
export class PromocoesComponent {
  private readonly catalogo = inject(CatalogoService);
  private readonly moeda = new MoedaPipe();

  /** GET /api/produtos/promocoes — null enquanto carrega */
  protected readonly promocoes = toSignal(
    this.catalogo.listarPromocoes().pipe(
      map((l) => l as Produto[] | null),
      catchError(() => of([] as Produto[]))
    ),
    { initialValue: null }
  );

  /** Catálogo completo, usado para montar os textos dos banners. */
  private readonly todos = toSignal(
    this.catalogo.listarProdutos().pipe(catchError(() => of([] as Produto[]))),
    { initialValue: [] as Produto[] }
  );

  /** Banners rotativos montados com números reais do banco. */
  protected readonly slides = computed<Slide[]>(() => {
    const todos = this.todos();
    const da = (slug: string) => todos.filter((p) => p.categoriaSlug === slug);
    const maiorDesconto = (lista: Produto[]) => Math.max(0, ...lista.map(percentualDesconto));
    const slides: Slide[] = [];

    const capinhas = maiorDesconto(da('capinhas'));
    if (capinhas > 0) {
      slides.push({
        titulo: 'Capinhas com', destaque: `até ${capinhas}% OFF`, cta: 'Comprar agora', categoria: 'capinhas',
        artes: [
          { tipo: 'case', cor: 'preto', estilo: 'left:18%;top:4%;transform:rotate(-6deg)' },
          { tipo: 'case', cor: 'azul', estilo: 'left:44%;top:0;transform:rotate(6deg)' }
        ]
      });
    }

    const peliculas = da('peliculas');
    if (peliculas.length) {
      const menor = Math.min(...peliculas.map(precoAtual));
      slides.push({
        titulo: 'Películas', destaque: `a partir de ${this.moeda.transform(menor)}`, cta: 'Ver películas', categoria: 'peliculas',
        artes: [{ tipo: 'film', estilo: 'left:28%;top:2%' }]
      });
    }

    const fones = maiorDesconto(da('fones'));
    if (fones > 0) {
      slides.push({
        titulo: 'Fones sem fio', destaque: `${fones}% OFF`, cta: 'Quero o meu', categoria: 'fones',
        artes: [{ tipo: 'buds', estilo: 'left:28%;top:2%' }]
      });
    }
    return slides;
  });

  protected readonly slideAtual = signal(0);
  protected readonly slide = computed(() => {
    const lista = this.slides();
    return lista.length ? lista[this.slideAtual() % lista.length] : null;
  });

  /** Cronômetro até o fim do dia (23:59:59). */
  protected readonly tempo = signal(this.calcularTempo());

  constructor() {
    const relogio = setInterval(() => this.tempo.set(this.calcularTempo()), 1000);
    const carrossel = setInterval(() => this.proximoSlide(), 5000);
    inject(DestroyRef).onDestroy(() => {
      clearInterval(relogio);
      clearInterval(carrossel);
    });
  }

  protected irPara(indice: number): void {
    this.slideAtual.set(indice);
  }

  private proximoSlide(): void {
    const total = this.slides().length;
    if (total > 1) this.slideAtual.update((i) => (i + 1) % total);
  }

  private calcularTempo(): { h: string; m: string; s: string } {
    const fim = new Date();
    fim.setHours(23, 59, 59, 0);
    const d = Math.max(0, fim.getTime() - Date.now());
    const dois = (n: number) => String(n).padStart(2, '0');
    return {
      h: dois(Math.floor(d / 36e5)),
      m: dois(Math.floor(d / 6e4) % 60),
      s: dois(Math.floor(d / 1e3) % 60)
    };
  }
}
