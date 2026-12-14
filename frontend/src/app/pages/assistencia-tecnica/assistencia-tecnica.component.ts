import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ServicoTecnico } from '../../core/models/assistencia';
import { AssistenciaService } from '../../core/services/assistencia.service';
import { ConfigService } from '../../core/services/config.service';
import { mensagemErro } from '../../core/utils/mensagem-erro';
import { mensagemCampo, validarTelefone } from '../../core/utils/validadores';
import { MascaraDirective } from '../../shared/directives/mascara.directive';
import { IconComponent, IconName } from '../../shared/components/icon/icon.component';
import { ToastService } from '../../shared/services/toast.service';

@Component({
  selector: 'app-assistencia-tecnica',
  standalone: true,
  imports: [ReactiveFormsModule, IconComponent, MascaraDirective],
  templateUrl: './assistencia-tecnica.component.html',
  styleUrl: './assistencia-tecnica.component.scss'
})
export class AssistenciaTecnicaComponent {
  private readonly assistencia = inject(AssistenciaService);
  private readonly toast = inject(ToastService);
  private readonly config = inject(ConfigService);

  private readonly painel = viewChild<ElementRef<HTMLElement>>('orc');

  protected readonly servicos = signal<ServicoTecnico[]>([]);
  protected readonly carregando = signal(true);
  protected readonly erroServicos = signal('');
  protected readonly enviando = signal(false);
  protected readonly protocolo = signal<number | null>(null);
  protected readonly linkWhatsApp = signal('');

  protected readonly form = inject(FormBuilder).nonNullable.group({
    nome: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    telefone: ['', [Validators.required, validarTelefone]],
    modelo: ['', [Validators.required, Validators.maxLength(60)]],
    servicoId: [null as number | null],
    descricao: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(500)]]
  });

  constructor() {
    this.assistencia
      .listarServicos()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (s) => {
          this.servicos.set(s);
          this.carregando.set(false);
          if (s.length && this.form.controls.servicoId.value == null) this.form.controls.servicoId.setValue(s[0].id);
        },
        error: (err) => {
          this.carregando.set(false);
          this.erroServicos.set(mensagemErro(err, 'Não foi possível carregar os serviços'));
        }
      });
  }

  protected erro(campo: string): string {
    return mensagemCampo(this.form.get(campo));
  }

  protected icone(s: ServicoTecnico): IconName {
    const n = s.nome.toLowerCase();
    if (n.includes('tela')) return 'screen';
    if (n.includes('bateria')) return 'battery';
    if (n.includes('conector')) return 'plug';
    if (n.includes('limpeza')) return 'spark';
    return 'dots';
  }

  protected preco(s: ServicoTecnico): string {
    if (s.precoEstimado == null) return 'sob consulta';
    return 'a partir de ' + s.precoEstimado.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  }

  /** Texto do orçamento que vai para o WhatsApp da loja. */
  private mensagemWhatsApp(
    v: { nome: string; telefone: string; modelo: string; servicoId: number | null; descricao: string },
    protocolo: number | null
  ): string {
    const s = this.servicos().find((x) => x.id === v.servicoId);
    const linhas = [
      'Olá, AMX Case! Gostaria de um orçamento de assistência técnica.',
      ...(protocolo ? [`*Solicitação nº ${protocolo}*`] : []),
      '',
      `*Nome:* ${v.nome.trim()}`,
      `*WhatsApp:* ${v.telefone.trim()}`,
      `*Aparelho:* ${v.modelo.trim()}`,
      `*Serviço:* ${s ? `${s.nome} (${this.preco(s)})` : 'Não informado'}`,
      `*Problema:* ${v.descricao.trim()}`
    ];
    return linhas.join('\n');
  }

  /** Abre a conversa com a loja (número vindo de GET /api/configuracoes/contato) com o texto pronto. */
  private abrirWhatsApp(janela: Window | null, texto: string): void {
    const url = `${this.config.whatsappUrl()}?text=${encodeURIComponent(texto)}`;
    this.linkWhatsApp.set(url);
    if (janela) janela.location.href = url;
    else window.open(url, '_blank', 'noopener');
  }

  protected escolher(s?: ServicoTecnico): void {
    if (s) this.form.controls.servicoId.setValue(s.id);
    this.painel()?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  protected enviar(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.toast.mostrar('Corrija os campos destacados');
      return;
    }
    const v = this.form.getRawValue();
    this.enviando.set(true);
    // Abre a aba já no clique (assim o navegador não bloqueia); o endereço do WhatsApp entra depois
    const janela = window.open('', '_blank');
    if (janela) janela.opener = null;
    this.assistencia
      .solicitar({
        servicoId: v.servicoId,
        nomeCliente: v.nome.trim(),
        telefone: v.telefone.trim(),
        modeloAparelho: v.modelo.trim(),
        descricaoProblema: v.descricao.trim()
      })
      .subscribe({
        next: (r) => {
          this.enviando.set(false);
          this.protocolo.set(r.id);
          this.abrirWhatsApp(janela, this.mensagemWhatsApp(v, r.id));
          this.form.reset({ servicoId: this.servicos()[0]?.id ?? null });
          this.toast.mostrar('Solicitação registrada! Confirme o envio no WhatsApp ✓', 2800);
        },
        error: (err) => {
          this.enviando.set(false);
          // Mesmo sem registrar no sistema, o pedido chega à loja pelo WhatsApp
          this.abrirWhatsApp(janela, this.mensagemWhatsApp(v, null));
          this.toast.mostrar(mensagemErro(err, 'Não foi possível registrar a solicitação') + ' — envie pelo WhatsApp', 3200);
        }
      });
  }
}
