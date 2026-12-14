/** Contratos usados no carrinho e no checkout (espelham os DTOs do backend). */

export interface ItemCarrinhoApi {
  itemId: number;
  variacaoId: number;
  sku: string;
  nomeProduto: string;
  modeloCelular?: string;
  cor?: string;
  quantidade: number;
  precoUnitario: number;
  subtotalItem: number;
  estoqueDisponivel: number;
}

/** GET/POST /api/carrinho */
export interface CarrinhoApi {
  carrinhoId: number;
  cupomCodigo?: string;
  subtotal: number;
  valorDesconto: number;
  total: number;
  itens: ItemCarrinhoApi[];
}

export type TipoFrete = 'RETIRADA' | 'PAC' | 'SEDEX';

/** POST /api/frete/calcular */
export interface OpcaoFrete {
  tipo: TipoFrete;
  descricao: string;
  prazoDias: number;
  valor: number;
}

export interface AuthResponse {
  token: string;
  clienteId: number;
  nome: string;
  email: string;
  perfil: 'CLIENTE' | 'ADMIN';
}

export interface RegistroRequest {
  nome: string;
  email: string;
  senha: string;
  cpf?: string;
  telefone?: string;
}

export interface EnderecoRequest {
  cep: string;
  logradouro: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
  principal: boolean;
}

export interface EnderecoResponse extends EnderecoRequest {
  id: number;
}

/** O backend também aceita BOLETO, mas a loja trabalha só com Pix e cartão. */
export type FormaPagamento = 'PIX' | 'CARTAO';

/** POST /api/pedidos */
export interface CriarPedidoRequest {
  tipoFrete: TipoFrete;
  enderecoId?: number | null;
  formaPagamento: FormaPagamento;
}

export interface PedidoResponse {
  id: number;
  status: string;
  tipoFrete: string;
  valorFrete: number;
  valorDesconto: number;
  valorTotal: number;
  formaPagamento: string;
  criadoEm: string;
  itens: { variacaoId: number; sku: string; nomeProduto: string; quantidade: number; precoUnitario: number }[];
}
