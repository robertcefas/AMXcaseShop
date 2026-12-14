import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ServicoTecnico, SolicitacaoAssistencia, SolicitacaoAssistenciaRequest } from '../models/assistencia';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class AssistenciaService {
  private readonly api = inject(ApiService);

  /** GET /api/servicos — ordenados pelo cadastro (mesma ordem do protótipo). */
  listarServicos(): Observable<ServicoTecnico[]> {
    return this.api.get<ServicoTecnico[]>('/servicos').pipe(map((s) => [...s].sort((a, b) => a.id - b.id)));
  }

  /** POST /api/assistencia/solicitacoes (público). */
  solicitar(dados: SolicitacaoAssistenciaRequest): Observable<SolicitacaoAssistencia> {
    return this.api.post<SolicitacaoAssistencia>('/assistencia/solicitacoes', dados);
  }
}
