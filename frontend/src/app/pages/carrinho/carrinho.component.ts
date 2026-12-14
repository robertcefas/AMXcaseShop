import { DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { OpcaoFrete } from '../../core/models/checkout';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { CheckoutService } from '../../core/services/checkout.service';
import { mensagemErro, sessaoInvalida } from '../../core/utils/mensagem-erro';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { MascaraDirective, aplicarMascara } from '../../shared/directives/mascara.directive';
import { AVISO_AREA_ENTREGA, cepAtendido, opcoesDaArea } from '../../core/utils/area-entrega';
import { ProductArtComponent } from '../../shared/components/product-art/product-art.component';
import { QuantitySelectorComponent } from '../../shared/components/quantity-selector/quantity-selector.component';
import { MoedaPipe } from '../../shared/pipes/moeda.pipe';
import { ToastService } from '../../shared/services/toast.service';

@Component({
  selector: 'app-carrinho',
  standalone: true,
  imports: [RouterLink, FormsModule, DecimalPipe, IconComponent, ProductArtComponent, QuantitySelectorComponent, MoedaPipe, MascaraDirective],
  templateUrl: './carrinho.component.html',
  styleUrl: './carrinho.component.scss'
})
export class CarrinhoComponent {
  protected readonly cart = inject(CartService);
  private readonly checkout = inject(CheckoutService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  protected codigoCupom = this.cart.cupom()?.codigo ?? '';
  protected cep = aplicarMascara('cep', this.cart.frete()?.cep ?? '');
  protected readonly opcoesFrete = signal<OpcaoFrete[]>([]);
  protected readonly foraDaArea = signal(false);
  protected readonly avisoArea = AVISO_AREA_ENTREGA;
  protected readonly calculandoFrete = signal(false);
  protected readonly aplicandoCupom = signal(false);

  constructor() {
    if (this.cep) this.calcularFrete();
  }

  protected alterarQuantidade(variacaoId: number, quantidade: number): void {
    this.cart.atualizarQuantidade(variacaoId, quantidade);
  }

  protected remover(variacaoId: number): void {
    this.cart.remover(variacaoId);
    this.toast.mostrar('Item removido');
  }

  // ---------- Cupom ----------
  protected alternarCupom(): void {
    if (this.cart.cupom()) {
      this.cart.cupom.set(null);
      this.codigoCupom = '';
      return;
    }
    const codigo = this.codigoCupom.trim().toUpperCase();
    if (!codigo) {
      this.toast.mostrar('Digite um cupom');
      return;
    }
    this.codigoCupom = codigo;

    if (!this.auth.isAuthenticated()) {
      // Sem login a API não valida cupons: guardamos e validamos na finalização.
      this.cart.cupom.set({ codigo, percentual: null });
      this.toast.mostrar('Cupom guardado — será validado ao finalizar');
      return;
    }

    this.aplicandoCupom.set(true);
    this.checkout.sincronizarCarrinho(this.cart.itens(), codigo).subscribe({
      next: (r) => {
        this.aplicandoCupom.set(false);
        this.cart.definirCupomValidado(codigo, r.subtotal, r.valorDesconto);
        this.toast.mostrar('Cupom aplicado ✓');
      },
      error: (err) => {
        this.aplicandoCupom.set(false);
        if (sessaoInvalida(err)) {
          this.checkout.sair();
          this.cart.cupom.set({ codigo, percentual: null });
          this.toast.mostrar('Cupom guardado — será validado ao finalizar');
          return;
        }
        this.toast.mostrar(mensagemErro(err, 'Cupom inválido'));
      }
    });
  }

  // ---------- Frete ----------
  protected calcularFrete(): void {
    const cep = this.cep.replace(/\D/g, '');
    if (cep.length !== 8) {
      this.toast.mostrar('Informe um CEP com 8 dígitos');
      return;
    }
    this.calculandoFrete.set(true);
    this.checkout.calcularFrete(cep).subscribe({
      next: (opcoes) => {
        this.calculandoFrete.set(false);
        opcoes = opcoesDaArea(opcoes, cep);
        this.foraDaArea.set(!cepAtendido(cep));
        this.opcoesFrete.set(opcoes);
        const atual = this.cart.frete()?.opcao.tipo;
        const escolhida = opcoes.find((o) => o.tipo === atual) ?? opcoes.find((o) => o.tipo === 'SEDEX') ?? opcoes[0];
        if (escolhida) this.cart.frete.set({ cep, opcao: escolhida });
      },
      error: (err) => {
        this.calculandoFrete.set(false);
        this.toast.mostrar(mensagemErro(err, 'Não foi possível calcular o frete'));
      }
    });
  }

  protected escolherFrete(opcao: OpcaoFrete): void {
    this.cart.frete.set({ cep: this.cep.replace(/\D/g, ''), opcao });
  }
}
