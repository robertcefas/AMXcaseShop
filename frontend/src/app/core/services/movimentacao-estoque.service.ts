import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { MovimentacaoEstoque, MovimentacaoRequest } from '../models/movimentacao';
import { ApiService } from './api.service';

/** Movimentações de estoque (ADMIN). Complementa o EstoqueService existente sem alterá-lo. */
@Injectable({ providedIn: 'root' })
export class MovimentacaoEstoqueService {
  private readonly api = inject(ApiService);

  /** GET /api/estoque/movimentacoes — mais recentes primeiro. */
  listar(variacaoId?: number): Observable<MovimentacaoEstoque[]> {
    return this.api.get<MovimentacaoEstoque[]>('/estoque/movimentacoes', variacaoId ? { variacaoId: String(variacaoId) } : undefined);
  }

  /** POST /api/estoque/movimentacoes — ENTRADA, SAIDA_VENDA, AJUSTE (define o saldo), DEVOLUCAO ou RESERVA. (responde 204, sem corpo). */
  registrar(dados: MovimentacaoRequest): Observable<void> {
    return this.api.post<void>('/estoque/movimentacoes', dados);
  }
}
