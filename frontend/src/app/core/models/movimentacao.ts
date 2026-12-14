import { TipoMovimentacao } from './estoque';

export interface MovimentacaoEstoque {
  id: number;
  variacaoId: number;
  sku: string;
  nomeProduto: string;
  tipo: TipoMovimentacao;
  quantidade: number;
  saldoAnterior: number;
  saldoNovo: number;
  motivo?: string | null;
  referenciaPedidoId?: number | null;
  responsavel?: string | null;
  criadoEm: string;
}

export interface MovimentacaoRequest {
  variacaoProdutoId: number;
  tipo: TipoMovimentacao;
  quantidade: number;
  motivo?: string;
}
