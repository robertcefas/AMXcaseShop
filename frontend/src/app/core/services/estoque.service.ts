import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AlertaEstoque, EstoqueResumo } from '../models/estoque';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class EstoqueService {
  private readonly api = inject(ApiService);

  listarResumo(): Observable<EstoqueResumo[]> {
    return this.api.get<EstoqueResumo[]>('/estoque');
  }

  listarAlertas(): Observable<AlertaEstoque[]> {
    return this.api.get<AlertaEstoque[]>('/estoque/alertas');
  }
}
