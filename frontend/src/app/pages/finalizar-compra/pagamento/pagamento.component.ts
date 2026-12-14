import { Component, input, model } from '@angular/core';
import { FormaPagamento } from '../../../core/models/checkout';
import { MoedaPipe } from '../../../shared/pipes/moeda.pipe';

/**
 * Etapa 3 — Pagamento. A forma escolhida (PIX ou CARTAO) é enviada em POST /api/pedidos.
 * O QR Code do Pix é uma imagem fixa de TESTE (assets/pagamento/pix-qrcode-teste.png).
 * Nenhum dado de cartão é digitado ou armazenado.
 */
@Component({
  selector: 'app-pagamento',
  standalone: true,
  imports: [MoedaPipe],
  template: `
    <h3>Pagamento</h3>
    <div class="stack">
      <label class="opt">
        <input type="radio" name="pay" value="PIX" [checked]="forma() === 'PIX'" (change)="forma.set('PIX')">
        <span><b>Pix</b><small>Aprovação imediata</small></span>
      </label>
      <label class="opt">
        <input type="radio" name="pay" value="CARTAO" [checked]="forma() === 'CARTAO'" (change)="forma.set('CARTAO')">
        <span><b>Cartão de crédito</b><small>até 3x sem juros</small></span>
      </label>
    </div>

    @if (forma() === 'PIX') {
      <div class="pixbox pix">
        <img src="assets/pagamento/pix-qrcode-teste.png" alt="QR Code Pix (teste)" width="180" height="180">
        <div>
          <b>Pague com Pix</b>
          <p>Abra o app do seu banco, escolha <b>Pix › Ler QR Code</b> e aponte a câmera.
            @if (total() > 0) { Valor: <b>{{ total() | moeda }}</b>. }</p>
          <span class="teste">QR Code de teste — ambiente de demonstração</span>
        </div>
      </div>
    } @else {
      <div class="pixbox">
        O pagamento com cartão é concluído no link enviado após a confirmação do pedido.
        Nenhum dado de cartão é digitado ou armazenado neste site.
      </div>
    }
  `,
  styles: [`
    h3 { font-size: 18px; margin-bottom: 18px; }
    .pixbox {
      margin-top: 14px;
      padding: 16px;
      border-radius: 14px;
      border: 1px dashed var(--amx-blue);
      background: rgba(7, 139, 255, .07);
      font-size: 13.5px;
      color: #cdd5e2;
    }
    .pix { display: flex; gap: 18px; align-items: center; }
    .pix img { width: 160px; height: 160px; border-radius: 10px; flex: none; background: #fff; }
    .pix b { color: #fff; }
    .pix > div > b:first-child { display: block; font-size: 15px; margin-bottom: 4px; }
    .pix p { margin-bottom: 10px; }
    .teste {
      display: inline-block;
      font-size: 11.5px;
      padding: 3px 10px;
      border-radius: 999px;
      background: rgba(255, 184, 0, .14);
      color: #ffc94d;
    }
    @media (max-width: 480px) {
      .pix { flex-direction: column; text-align: center; }
    }
  `]
})
export class PagamentoComponent {
  readonly forma = model<FormaPagamento>('PIX');
  readonly total = input(0);
}
