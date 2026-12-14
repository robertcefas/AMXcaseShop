import { Directive, ElementRef, HostListener, inject, input } from '@angular/core';
import { NgControl } from '@angular/forms';

export type TipoMascara = 'cpf' | 'cep' | 'telefone' | 'nome' | 'email' | 'cidadeUf' | 'numeroEndereco' | 'cupom' | 'inteiro';

const so = (v: string) => v.replace(/\D/g, '');

/** Aplica a máscara e o limite de caracteres de cada tipo de campo. */
export function aplicarMascara(tipo: TipoMascara, valor: string): string {
  const v = valor ?? '';
  switch (tipo) {
    case 'cpf': {
      const d = so(v).slice(0, 11);
      return d
        .replace(/^(\d{3})(\d)/, '$1.$2')
        .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
        .replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
    }
    case 'cep': {
      const d = so(v).slice(0, 8);
      return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
    }
    case 'telefone': {
      const d = so(v).slice(0, 11);
      if (d.length <= 2) return d.length ? `(${d}` : '';
      const ddd = `(${d.slice(0, 2)}) `;
      const resto = d.slice(2);
      // 8 dígitos = fixo (0000-0000); 9 dígitos = celular (00000-0000)
      const corte = d.length === 11 ? 5 : 4;
      return resto.length > corte ? ddd + resto.slice(0, corte) + '-' + resto.slice(corte) : ddd + resto;
    }
    case 'nome':
      return v.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ' .-]/g, '').replace(/\s{2,}/g, ' ').replace(/^\s+/, '');
    case 'email':
      return v.replace(/\s/g, '').toLowerCase();
    case 'cidadeUf': {
      const i = v.indexOf('/');
      const cidade = (i < 0 ? v : v.slice(0, i)).replace(/[^A-Za-zÀ-ÖØ-öø-ÿ' .-]/g, '').replace(/^\s+/, '');
      if (i < 0) return cidade;
      return `${cidade.trimEnd()}/${v.slice(i + 1).replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 2)}`;
    }
    case 'numeroEndereco':
      return v.replace(/[^0-9A-Za-z/ -]/g, '').toUpperCase().slice(0, 10);
    case 'cupom':
      return v.replace(/[^0-9A-Za-z]/g, '').toUpperCase().slice(0, 20);
    case 'inteiro':
      return so(v).replace(/^0+(?=\d)/, '').slice(0, 5);
  }
}

/**
 * Uso: <input appMascara="cpf" formControlName="cpf">
 * Formata enquanto digita, bloqueia caracteres inválidos e mantém o cursor no lugar.
 * Funciona com formControlName e ngModel.
 */
@Directive({
  selector: 'input[appMascara]',
  standalone: true
})
export class MascaraDirective {
  readonly appMascara = input.required<TipoMascara>();

  private readonly el = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private readonly ngControl = inject(NgControl, { optional: true, self: true });

  @HostListener('input')
  aoDigitar(): void {
    const bruto = this.el.value;
    const formatado = aplicarMascara(this.appMascara(), bruto);
    if (formatado === bruto) return;

    // Mantém o cursor depois do mesmo número de caracteres "úteis"
    const pos = this.el.selectionStart ?? bruto.length;
    const uteis = (s: string) => s.replace(/[^0-9A-Za-zÀ-ÿ@._]/g, '').length;
    const alvo = uteis(aplicarMascara(this.appMascara(), bruto.slice(0, pos)));
    let novaPos = formatado.length;
    for (let i = 0, n = 0; i <= formatado.length; i++) {
      if (n >= alvo) { novaPos = i; break; }
      if (/[0-9A-Za-zÀ-ÿ@._]/.test(formatado[i] ?? '')) n++;
    }

    this.el.value = formatado;
    if (this.el.type !== 'email' && this.el.type !== 'number') this.el.setSelectionRange(novaPos, novaPos);
    this.ngControl?.control?.setValue(formatado, { emitModelToViewChange: false });
    this.ngControl?.viewToModelUpdate(formatado);
  }

  /** Colar/autopreencher também passa pela máscara. */
  @HostListener('blur')
  aoSair(): void {
    const v = aplicarMascara(this.appMascara(), this.el.value).trim();
    if (v !== this.el.value) {
      this.el.value = v;
      this.ngControl?.control?.setValue(v, { emitModelToViewChange: false });
      this.ngControl?.viewToModelUpdate(v);
    }
  }
}
