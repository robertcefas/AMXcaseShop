import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiService } from './api.service';

export interface ContatoLoja {
  whatsappNumero: string;
  whatsappExibicao: string;
  instagramUrl: string;
}

@Injectable({ providedIn: 'root' })
export class ConfigService {
  private readonly api = inject(ApiService);

  private readonly contato = signal<ContatoLoja>({
    whatsappNumero: '5571983029497',
    whatsappExibicao: environment.whatsappDisplay,
    instagramUrl: environment.instagramUrl
  });

  readonly instagramUrl = computed(() => this.contato().instagramUrl);
  readonly whatsappDisplay = computed(() => this.contato().whatsappExibicao);
  readonly whatsappUrl = computed(() => `https://wa.me/${this.contato().whatsappNumero}`);

  carregarContato(): void {
    this.api
      .get<ContatoLoja>('/configuracoes/contato')
      .pipe(catchError(() => of(this.contato())))
      .subscribe((dados) => this.contato.set(dados));
  }
}
