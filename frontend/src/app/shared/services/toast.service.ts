import { Injectable, signal } from '@angular/core';

/** Mensagens rápidas de feedback ("Adicionado ao carrinho ✓" etc.). */
@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly mensagem = signal('');
  readonly visivel = signal(false);
  private timer?: ReturnType<typeof setTimeout>;

  mostrar(mensagem: string, duracaoMs = 1800): void {
    this.mensagem.set(mensagem);
    this.visivel.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.visivel.set(false), duracaoMs);
  }
}
