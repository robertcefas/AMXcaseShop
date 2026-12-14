export interface Produto {
  id: number;
  nome: string;
  slug: string;
  marca?: string;
  categoria: string;
  categoriaSlug?: string;
  preco: number;
  precoPromocional?: number;
  emPromocao: boolean;
  destaque: boolean;
  imagemUrl?: string;
  estoqueTotal?: number;
}

export interface VariacaoDisponivel {
  id: number;
  sku: string;
  modeloCelular?: string;
  cor?: string;
  armazenamento?: string;
  quantidadeEstoque: number;
}

/** Resposta de GET /api/produtos/{id} */
export interface ProdutoDetalhe {
  id: number;
  categoriaId: number;
  categoria: string;
  nome: string;
  slug: string;
  descricao?: string;
  marca?: string;
  preco: number;
  precoPromocional?: number;
  emPromocao: boolean;
  destaque: boolean;
  imagemUrl?: string;
  variacoes: VariacaoDisponivel[];
}

export interface ProdutoFiltro {
  categoria?: string;
  q?: string;
  ordem?: 'rel' | 'menor' | 'maior';
}

/** Preço efetivamente cobrado (o backend usa o promocional quando em promoção). */
export function precoAtual(p: Pick<Produto, 'preco' | 'precoPromocional' | 'emPromocao'>): number {
  return p.emPromocao && p.precoPromocional != null ? p.precoPromocional : p.preco;
}

/** Preço "de" (riscado), só quando há promoção. */
export function precoAnterior(p: Pick<Produto, 'preco' | 'precoPromocional' | 'emPromocao'>): number | null {
  return p.emPromocao && p.precoPromocional != null ? p.preco : null;
}

export function percentualDesconto(p: Pick<Produto, 'preco' | 'precoPromocional' | 'emPromocao'>): number {
  const antes = precoAnterior(p);
  return antes ? Math.round((1 - precoAtual(p) / antes) * 100) : 0;
}
