import { DatePipe } from '@angular/common';
import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AlertaEstoque, EstoqueResumo, TipoMovimentacao } from '../../core/models/estoque';
import { MovimentacaoEstoque } from '../../core/models/movimentacao';
import { AuthService } from '../../core/services/auth.service';
import { CheckoutService } from '../../core/services/checkout.service';
import { EstoqueService } from '../../core/services/estoque.service';
import { MovimentacaoEstoqueService } from '../../core/services/movimentacao-estoque.service';
import { mensagemErro, sessaoInvalida } from '../../core/utils/mensagem-erro';
import { lerPayloadJwt } from '../../core/utils/jwt';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { ToastService } from '../../shared/services/toast.service';

export const TIPOS_MOVIMENTACAO: { valor: TipoMovimentacao; rotulo: string; sinal: string }[] = [
  { valor: 'ENTRADA', rotulo: 'Entrada (reposição)', sinal: '+' },
  { valor: 'DEVOLUCAO', rotulo: 'Devolução de cliente', sinal: '+' },
  { valor: 'SAIDA_VENDA', rotulo: 'Saída por venda', sinal: '−' },
  { valor: 'RESERVA', rotulo: 'Reserva', sinal: '−' },
  { valor: 'AJUSTE', rotulo: 'Ajuste (define o saldo)', sinal: '=' }
];

/** Painel do lojista: resumo por SKU, alertas de estoque mínimo e movimentações (API /api/estoque). */
@Component({
  selector: 'app-admin-estoque',
  standalone: true,
  imports: [RouterLink, FormsModule, ReactiveFormsModule, DatePipe, IconComponent],
  templateUrl: './admin-estoque.component.html',
  styleUrl: './admin-estoque.component.scss'
})
export class AdminEstoqueComponent {
  private readonly estoque = inject(EstoqueService);
  private readonly movimentacoes = inject(MovimentacaoEstoqueService);
  private readonly auth = inject(AuthService);
  private readonly checkout = inject(CheckoutService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly painelMov = viewChild<ElementRef<HTMLElement>>('mov');

  protected readonly tipos = TIPOS_MOVIMENTACAO;
  protected readonly usuario = lerPayloadJwt(this.auth.getToken())?.sub ?? '';

  protected readonly carregando = signal(true);
  protected readonly erro = signal('');
  protected readonly salvando = signal(false);
  protected readonly itens = signal<EstoqueResumo[]>([]);
  protected readonly alertas = signal<AlertaEstoque[]>([]);
  protected readonly historico = signal<MovimentacaoEstoque[]>([]);

  protected readonly busca = signal('');
  protected readonly somenteBaixo = signal(false);

  protected readonly filtrados = computed(() => {
    const q = this.busca().trim().toLowerCase();
    return this.itens()
      .filter((i) => !this.somenteBaixo() || i.estoqueBaixo)
      .filter((i) => !q || [i.sku, i.nomeProduto, i.modeloCelular, i.cor].some((t) => t?.toLowerCase().includes(q)))
      .sort((a, b) => Number(b.estoqueBaixo) - Number(a.estoqueBaixo) || a.nomeProduto.localeCompare(b.nomeProduto));
  });

  protected readonly totalUnidades = computed(() => this.itens().reduce((s, i) => s + i.quantidadeEstoque, 0));
  protected readonly vendidas = computed(() =>
    this.historico().filter((m) => m.tipo === 'SAIDA_VENDA').reduce((s, m) => s + m.quantidade, 0)
  );

  protected readonly form = inject(FormBuilder).nonNullable.group({
    variacaoId: [null as number | null, Validators.required],
    tipo: ['ENTRADA' as TipoMovimentacao, Validators.required],
    quantidade: [1, [Validators.required, Validators.min(0), Validators.max(99999)]],
    motivo: ['', Validators.maxLength(255)]
  });

  protected readonly selecionado = signal<EstoqueResumo | null>(null);

  constructor() {
    this.carregar();
    this.form.controls.variacaoId.valueChanges.subscribe((id) =>
      this.selecionado.set(this.itens().find((i) => i.variacaoId === Number(id)) ?? null)
    );
  }

  protected carregar(): void {
    this.carregando.set(true);
    forkJoin({
      itens: this.estoque.listarResumo(),
      alertas: this.estoque.listarAlertas(),
      historico: this.movimentacoes.listar()
    }).subscribe({
      next: ({ itens, alertas, historico }) => {
        this.itens.set(itens);
        this.alertas.set(alertas);
        this.historico.set(historico);
        this.carregando.set(false);
        this.erro.set('');
        const id = this.form.controls.variacaoId.value;
        if (id != null) this.selecionado.set(itens.find((i) => i.variacaoId === id) ?? null);
      },
      error: (err) => this.tratarErro(err, 'Não foi possível carregar o estoque')
    });
  }

  protected movimentar(variacaoId: number, tipo: TipoMovimentacao = 'ENTRADA', quantidade = 1): void {
    this.form.patchValue({ variacaoId, tipo, quantidade, motivo: tipo === 'ENTRADA' ? 'Reposição de estoque' : '' });
    this.painelMov()?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  /** Sugere repor até o dobro do mínimo. */
  protected repor(a: AlertaEstoque): void {
    this.movimentar(a.variacaoId, 'ENTRADA', Math.max(1, a.estoqueMinimo * 2 - a.quantidadeAtual));
  }

  protected previsto(): number | null {
    const s = this.selecionado();
    const { tipo, quantidade } = this.form.getRawValue();
    if (!s || quantidade == null) return null;
    if (tipo === 'AJUSTE') return quantidade;
    return tipo === 'ENTRADA' || tipo === 'DEVOLUCAO' ? s.quantidadeEstoque + quantidade : s.quantidadeEstoque - quantidade;
  }

  protected registrar(): void {
    this.form.markAllAsTouched();
    const v = this.form.getRawValue();
    if (this.form.invalid || v.variacaoId == null) {
      this.toast.mostrar('Escolha o SKU e a quantidade');
      return;
    }
    if (v.tipo !== 'AJUSTE' && v.quantidade < 1) {
      this.toast.mostrar('A quantidade deve ser maior que zero');
      return;
    }
    const previsto = this.previsto();
    if (previsto != null && previsto < 0) {
      this.toast.mostrar('Saldo insuficiente para essa saída');
      return;
    }
    this.salvando.set(true);
    this.movimentacoes
      .registrar({ variacaoProdutoId: Number(v.variacaoId), tipo: v.tipo, quantidade: Number(v.quantidade), motivo: v.motivo.trim() || undefined })
      .subscribe({
        next: () => {
          this.salvando.set(false);
          const s = this.selecionado();
          this.toast.mostrar(s ? `Estoque de ${s.sku}: ${s.quantidadeEstoque} → ${previsto} ✓` : 'Movimentação registrada ✓', 2400);
          this.form.patchValue({ quantidade: 1, motivo: '' });
          this.carregar();
        },
        error: (err) => {
          this.salvando.set(false);
          this.tratarErro(err, 'Não foi possível registrar a movimentação');
        }
      });
  }

  protected rotuloTipo(t: TipoMovimentacao): string {
    return this.tipos.find((x) => x.valor === t)?.rotulo.replace(/ \(.*\)/, '') ?? t;
  }

  protected sinal(m: MovimentacaoEstoque): string {
    const d = m.saldoNovo - m.saldoAnterior;
    return d > 0 ? `+${d}` : d < 0 ? `−${-d}` : '0';
  }

  protected detalhe(i: EstoqueResumo): string {
    return [i.modeloCelular, i.cor, i.armazenamento].filter(Boolean).join(" · ");
  }

  /** Largura da barra: estoque em relação a 3× o mínimo. */
  protected nivel(i: EstoqueResumo): number {
    const ref = Math.max(1, i.estoqueMinimo * 3);
    return Math.min(100, Math.round((i.quantidadeEstoque / ref) * 100));
  }

  protected sair(): void {
    this.checkout.sair();
    this.router.navigateByUrl('/login');
  }

  private tratarErro(err: unknown, padrao: string): void {
    this.carregando.set(false);
    if (sessaoInvalida(err)) {
      this.checkout.sair();
      this.router.navigate(['/login'], { queryParams: { voltar: '/admin/estoque' } });
      return;
    }
    const msg = mensagemErro(err, padrao);
    this.erro.set(msg);
    this.toast.mostrar(msg);
  }
}
