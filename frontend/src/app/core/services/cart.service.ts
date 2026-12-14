import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { OpcaoFrete } from '../models/checkout';
import { Produto, precoAtual } from '../models/produto';
import { CatalogoService } from './catalogo.service';

/** Item guardado no carrinho local (antes do login). */
export interface ItemCarrinhoLocal {
  produtoId: number;
  variacaoId: number;
  nome: string;
  categoriaSlug?: string;
  imagemUrl?: string;
  modeloCelular?: string;
  cor?: string;
  precoUnitario: number;
  quantidade: number;
  estoqueDisponivel: number;
}

const STORAGE_KEY = 'amx_cart';

/**
 * Carrinho de compras.
 * Enquanto o cliente não está logado, os itens ficam no localStorage
 * (com dados vindos da API). No checkout eles são enviados para
 * /api/carrinho, que exige autenticação JWT.
 */
@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly catalogo = inject(CatalogoService);

  readonly itens = signal<ItemCarrinhoLocal[]>(this.carregar());
  readonly itemCount = computed(() => this.itens().reduce((s, i) => s + i.quantidade, 0));
  readonly subtotal = computed(() => this.itens().reduce((s, i) => s + i.precoUnitario * i.quantidade, 0));

  /**
   * Cupom informado pelo cliente. `percentual` só é conhecido depois que o
   * backend valida o código (POST /api/carrinho/cupom, que exige login);
   * até lá ele fica "pendente" e é validado na finalização.
   */
  readonly cupom = signal<{ codigo: string; percentual: number | null } | null>(this.lerSessao('amx_cupom'));
  readonly desconto = computed(() => {
    const c = this.cupom();
    return c?.percentual ? Math.round(this.subtotal() * c.percentual * 100) / 100 : 0;
  });

  /** Opção de frete escolhida (valores vindos de POST /api/frete/calcular). */
  readonly frete = signal<{ cep: string; opcao: OpcaoFrete } | null>(this.lerSessao('amx_frete'));
  readonly total = computed(() =>
    Math.max(0, this.subtotal() - this.desconto()) + (this.frete()?.opcao.valor ?? 0)
  );

  constructor() {
    // Cupom e frete sobrevivem a um recarregamento da página (sessionStorage)
    effect(() => this.gravarSessao('amx_cupom', this.cupom()));
    effect(() => this.gravarSessao('amx_frete', this.frete()));
  }

  private lerSessao<T>(chave: string): T | null {
    try {
      return JSON.parse(sessionStorage.getItem(chave) || 'null') as T | null;
    } catch {
      return null;
    }
  }

  private gravarSessao(chave: string, valor: unknown): void {
    try {
      if (valor == null) sessionStorage.removeItem(chave);
      else sessionStorage.setItem(chave, JSON.stringify(valor));
    } catch {
      /* armazenamento indisponível */
    }
  }

  /** Busca o produto na API, escolhe a primeira variação com estoque e adiciona. */
  adicionarProduto(produto: Pick<Produto, 'id' | 'categoriaSlug'>, quantidade = 1): Observable<ItemCarrinhoLocal> {
    return this.catalogo.buscarProduto(produto.id).pipe(
      map((detalhe) => {
        const variacao = detalhe.variacoes.find((v) => v.quantidadeEstoque > 0);
        if (!variacao) throw new Error('Produto sem estoque no momento');
        return {
          produtoId: detalhe.id,
          variacaoId: variacao.id,
          nome: detalhe.nome,
          categoriaSlug: produto.categoriaSlug,
          imagemUrl: detalhe.imagemUrl,
          modeloCelular: variacao.modeloCelular,
          cor: variacao.cor,
          precoUnitario: precoAtual(detalhe),
          quantidade,
          estoqueDisponivel: variacao.quantidadeEstoque
        } satisfies ItemCarrinhoLocal;
      }),
      tap((novo) => {
        const existente = this.itens().find((i) => i.variacaoId === novo.variacaoId);
        if (existente && existente.quantidade + quantidade > novo.estoqueDisponivel) {
          throw new Error('Quantidade máxima em estoque atingida');
        }
        this.itens.update((lista) =>
          existente
            ? lista.map((i) => (i.variacaoId === novo.variacaoId
                ? { ...i, quantidade: i.quantidade + quantidade, estoqueDisponivel: novo.estoqueDisponivel }
                : i))
            : [...lista, novo]
        );
        this.salvar();
      })
    );
  }

  atualizarQuantidade(variacaoId: number, quantidade: number): void {
    if (quantidade <= 0) {
      this.remover(variacaoId);
      return;
    }
    this.itens.update((lista) =>
      lista.map((i) => (i.variacaoId === variacaoId
        ? { ...i, quantidade: Math.min(quantidade, i.estoqueDisponivel) }
        : i))
    );
    this.salvar();
  }

  remover(variacaoId: number): void {
    this.itens.update((lista) => lista.filter((i) => i.variacaoId !== variacaoId));
    this.salvar();
  }

  /** Registra o resultado da validação do cupom feita pelo backend. */
  definirCupomValidado(codigo: string, subtotal: number, valorDesconto: number): void {
    this.cupom.set({ codigo, percentual: subtotal > 0 ? valorDesconto / subtotal : 0 });
  }

  limpar(): void {
    this.cupom.set(null);
    this.frete.set(null);
    this.itens.set([]);
    this.salvar();
  }

  private carregar(): ItemCarrinhoLocal[] {
    try {
      const dados = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(dados) ? dados.filter((i) => i && typeof i.variacaoId === 'number') : [];
    } catch {
      return [];
    }
  }

  private salvar(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.itens()));
    } catch {
      /* armazenamento indisponível: mantém só em memória */
    }
  }
}
