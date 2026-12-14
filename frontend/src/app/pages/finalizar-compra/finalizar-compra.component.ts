import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable, catchError, map, of, switchMap } from 'rxjs';
import { CarrinhoApi, FormaPagamento, OpcaoFrete, PedidoResponse } from '../../core/models/checkout';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { CheckoutService } from '../../core/services/checkout.service';
import { mensagemErro, sessaoInvalida } from '../../core/utils/mensagem-erro';
import { validarCep, validarCidadeUf, validarCpf, validarEmail, validarTelefone } from '../../core/utils/validadores';
import { AVISO_AREA_ENTREGA, cepAtendido, cidadeDoCep, opcoesDaArea, validarCidadeAtendida } from '../../core/utils/area-entrega';
import { aplicarMascara } from '../../shared/directives/mascara.directive';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { ProductArtComponent } from '../../shared/components/product-art/product-art.component';
import { StepperComponent } from '../../shared/components/stepper/stepper.component';
import { MoedaPipe } from '../../shared/pipes/moeda.pipe';
import { ToastService } from '../../shared/services/toast.service';
import { DadosPessoaisComponent } from './dados-pessoais/dados-pessoais.component';
import { EntregaComponent } from './entrega/entrega.component';
import { PagamentoComponent } from './pagamento/pagamento.component';

@Component({
  selector: 'app-finalizar-compra',
  standalone: true,
  imports: [
    RouterLink, ReactiveFormsModule, IconComponent, ProductArtComponent, StepperComponent, MoedaPipe,
    DadosPessoaisComponent, EntregaComponent, PagamentoComponent
  ],
  templateUrl: './finalizar-compra.component.html',
  styleUrl: './finalizar-compra.component.scss'
})
export class FinalizarCompraComponent implements OnInit {
  protected readonly cart = inject(CartService);
  protected readonly checkout = inject(CheckoutService);
  protected readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly etapa = signal(1);
  protected readonly processando = signal(false);
  protected readonly erro = signal('');
  protected readonly pedido = signal<PedidoResponse | null>(null);
  protected readonly modoLogin = signal(false);

  /** Resumo calculado pelo backend depois de sincronizar o carrinho. */
  protected readonly resumoServidor = signal<CarrinhoApi | null>(null);
  protected readonly opcoesFrete = signal<OpcaoFrete[]>([]);
  protected readonly foraDaArea = signal(false);
  protected readonly formaPagamento = signal<FormaPagamento>('PIX');

  protected readonly dados = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    email: ['', [Validators.required, validarEmail, Validators.maxLength(150)]],
    telefone: ['', [Validators.required, validarTelefone]],
    cpf: ['', [Validators.required, validarCpf]],
    senha: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(60)]]
  });

  protected readonly entrega = this.fb.nonNullable.group({
    cep: ['', [Validators.required, validarCep]],
    rua: ['', [Validators.required, Validators.maxLength(150)]],
    numero: ['', [Validators.required, Validators.maxLength(10)]],
    bairro: ['', [Validators.required, Validators.maxLength(100)]],
    cidade: ['', [Validators.required, validarCidadeUf, validarCidadeAtendida]]
  });

  protected readonly subtotal = computed(() => this.resumoServidor()?.subtotal ?? this.cart.subtotal());
  protected readonly desconto = computed(() => this.resumoServidor()?.valorDesconto ?? this.cart.desconto());
  protected readonly valorFrete = computed(() => this.cart.frete()?.opcao.valor ?? 0);
  protected readonly total = computed(() => Math.max(0, this.subtotal() - this.desconto()) + this.valorFrete());
  protected readonly retirada = computed(() => this.cart.frete()?.opcao.tipo === 'RETIRADA');

  ngOnInit(): void {
    const frete = this.cart.frete();
    if (frete) {
      this.entrega.controls.cep.setValue(aplicarMascara('cep', frete.cep), { emitEvent: false });
      this.buscarFrete(frete.cep);
    }
    // Calcula o frete assim que o CEP fica completo (8 dígitos)
    this.entrega.controls.cep.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((cep) => {
      const d = (cep ?? '').replace(/\D/g, '');
      if (d.length === 8 && d !== this.cart.frete()?.cep) this.buscarFrete(d);
    });
    this.checkout.carregarCliente().subscribe({
      error: (err) => {
        if (sessaoInvalida(err)) this.checkout.sair();
      }
    });
  }

  // ---------- Etapa 1: dados pessoais / conta ----------
  protected alternarModo(): void {
    this.modoLogin.update((v) => !v);
    this.erro.set('');
  }

  protected sairDaConta(): void {
    this.checkout.sair();
    this.resumoServidor.set(null);
  }

  protected continuarParaEntrega(): void {
    this.erro.set('');
    if (this.auth.isAuthenticated() && this.checkout.cliente()) {
      this.sincronizar();
      return;
    }

    const campos = this.modoLogin() ? (['email', 'senha'] as const) : (['nome', 'email', 'telefone', 'cpf', 'senha'] as const);
    const invalidos = campos.filter((c) => this.dados.controls[c].invalid);
    campos.forEach((c) => this.dados.controls[c].markAsTouched());
    if (invalidos.length) {
      this.toast.mostrar('Corrija os campos destacados');
      return;
    }

    const v = this.dados.getRawValue();
    const autenticar$ = this.modoLogin()
      ? this.checkout.login(v.email.trim(), v.senha)
      : this.checkout.registrar({ nome: v.nome.trim(), email: v.email.trim(), senha: v.senha, cpf: v.cpf.trim(), telefone: v.telefone.trim() });

    this.processando.set(true);
    autenticar$.subscribe({
      next: () => this.sincronizar(),
      error: (err) => this.falhar(err, this.modoLogin() ? 'E-mail ou senha inválidos' : 'Não foi possível criar sua conta')
    });
  }

  /** Envia o carrinho local para /api/carrinho e valida o cupom (se houver). */
  private sincronizar(): void {
    this.processando.set(true);
    const cupom = this.cart.cupom();
    this.checkout
      .sincronizarCarrinho(this.cart.itens())
      .pipe(
        switchMap((resumo): Observable<CarrinhoApi> =>
          cupom
            ? this.checkout.aplicarCupom(cupom.codigo).pipe(
                map((r) => {
                  this.cart.definirCupomValidado(cupom.codigo, r.subtotal, r.valorDesconto);
                  return r;
                }),
                catchError((err) => {
                  this.cart.cupom.set(null);
                  this.toast.mostrar(mensagemErro(err, 'Cupom inválido') + ' — cupom removido');
                  return of(resumo);
                })
              )
            : of(resumo)
        )
      )
      .subscribe({
        next: (resumo) => {
          this.processando.set(false);
          this.resumoServidor.set(resumo);
          this.irPara(2);
        },
        error: (err) => this.falhar(err, 'Não foi possível preparar seu carrinho')
      });
  }

  // ---------- Etapa 2: entrega ----------
  protected buscarFrete(cep: string): void {
    const limpo = cep.replace(/\D/g, '');
    if (limpo.length !== 8) return;
    this.checkout.calcularFrete(limpo).subscribe({
      next: (opcoes) => {
        // Entrega só em Salvador e região; fora disso, apenas retirada na loja
        opcoes = opcoesDaArea(opcoes, limpo);
        const cidade = cidadeDoCep(limpo);
        this.foraDaArea.set(!cidade);
        const campoCidade = this.entrega.controls.cidade;
        if (cidade && !campoCidade.value) campoCidade.setValue(`${cidade}/BA`);
        this.opcoesFrete.set(opcoes);
        const atual = this.cart.frete()?.opcao.tipo;
        const escolhida = opcoes.find((o) => o.tipo === atual) ?? opcoes.find((o) => o.tipo === 'SEDEX') ?? opcoes[0];
        if (escolhida) this.cart.frete.set({ cep: limpo, opcao: escolhida });
      },
      error: (err) => this.toast.mostrar(mensagemErro(err, 'Não foi possível calcular o frete'))
    });
  }

  protected escolherFrete(opcao: OpcaoFrete): void {
    this.cart.frete.set({ cep: this.entrega.controls.cep.value.replace(/\D/g, ''), opcao });
  }

  protected continuarParaPagamento(): void {
    const campos = this.retirada() ? (['cep'] as const) : (['cep', 'rua', 'numero', 'bairro', 'cidade'] as const);
    campos.forEach((c) => this.entrega.controls[c].markAsTouched());
    if (campos.some((c) => this.entrega.controls[c].invalid)) {
      this.toast.mostrar('Corrija os campos destacados');
      return;
    }
    if (!this.cart.frete()) {
      this.toast.mostrar('Escolha uma opção de entrega');
      return;
    }
    if (!this.retirada() && !cepAtendido(this.entrega.controls.cep.value)) {
      this.toast.mostrar(AVISO_AREA_ENTREGA);
      return;
    }
    this.irPara(3);
  }

  // ---------- Etapa 3: pagamento e pedido ----------
  protected confirmarPedido(): void {
    const frete = this.cart.frete();
    if (!frete) {
      this.irPara(2);
      return;
    }
    this.processando.set(true);
    this.erro.set('');

    const endereco$: Observable<number | null> = this.retirada()
      ? of(null)
      : this.checkout.criarEndereco(this.montarEndereco()).pipe(map((e) => e.id));

    endereco$
      .pipe(
        switchMap((enderecoId) =>
          this.checkout.criarPedido({ tipoFrete: frete.opcao.tipo, enderecoId, formaPagamento: this.formaPagamento() })
        )
      )
      .subscribe({
        next: (pedido) => {
          this.processando.set(false);
          this.pedido.set(pedido);
          this.cart.limpar();
          window.scrollTo({ top: 0 });
        },
        error: (err) => this.falhar(err, 'Não foi possível concluir o pedido')
      });
  }

  private montarEndereco() {
    const v = this.entrega.getRawValue();
    const [cidade, uf] = v.cidade.split('/').map((s) => s.trim());
    return {
      cep: v.cep.replace(/\D/g, ''),
      logradouro: v.rua.trim(),
      numero: v.numero.trim(),
      bairro: v.bairro.trim(),
      cidade,
      estado: uf.toUpperCase(),
      principal: true
    };
  }

  protected irPara(etapa: number): void {
    this.etapa.set(etapa);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private falhar(err: unknown, padrao: string): void {
    this.processando.set(false);
    if (sessaoInvalida(err)) {
      this.checkout.sair();
      this.etapa.set(1);
    }
    const msg = mensagemErro(err, padrao);
    this.erro.set(msg);
    this.toast.mostrar(msg);
  }
}
