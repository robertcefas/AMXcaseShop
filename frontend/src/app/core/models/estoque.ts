export type TipoMovimentacao = 'ENTRADA' | 'SAIDA_VENDA' | 'AJUSTE' | 'DEVOLUCAO' | 'RESERVA';

export interface EstoqueResumo {
  variacaoId: number;
  sku: string;
  nomeProduto: string;
  modeloCelular?: string;
  cor?: string;
  armazenamento?: string;
  quantidadeEstoque: number;
  estoqueMinimo: number;
  estoqueBaixo: boolean;
}

export interface AlertaEstoque {
  variacaoId: number;
  sku: string;
  nomeProduto: string;
  quantidadeAtual: number;
  estoqueMinimo: number;
}
