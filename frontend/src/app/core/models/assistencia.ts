export interface ServicoTecnico {
  id: number;
  nome: string;
  descricao?: string | null;
  precoEstimado?: number | null;
  prazoEstimado?: string | null;
  ativo: boolean;
}

export interface SolicitacaoAssistenciaRequest {
  servicoId?: number | null;
  nomeCliente: string;
  telefone: string;
  modeloAparelho: string;
  descricaoProblema: string;
}

export interface SolicitacaoAssistencia extends SolicitacaoAssistenciaRequest {
  id: number;
  servicoNome?: string | null;
  status: string;
  criadoEm: string;
}
