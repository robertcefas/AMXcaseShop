import { Component, input, output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Cliente } from '../../../core/models/cliente';
import { mensagemCampo } from '../../../core/utils/validadores';
import { MascaraDirective } from '../../../shared/directives/mascara.directive';

/**
 * Etapa 1 — Dados pessoais.
 * Cria a conta do cliente (POST /api/auth/register) ou faz login (POST /api/auth/login),
 * já que o carrinho e o pedido da API exigem autenticação JWT.
 */
@Component({
  selector: 'app-dados-pessoais',
  standalone: true,
  imports: [ReactiveFormsModule, MascaraDirective],
  template: `
    <h3>Dados Pessoais</h3>

    @if (cliente(); as c) {
      <div class="logado">
        <p>Você está comprando como <b>{{ c.nome }}</b><br><small>{{ c.email }}</small></p>
        <button type="button" class="link" (click)="sair.emit()">Não é você? Trocar de conta</button>
      </div>
    } @else {
      <div [formGroup]="form()">
        @if (!modoLogin()) {
          <div class="field">
            <label for="co-nome">Nome completo <i>*</i></label>
            <input id="co-nome" class="input" appMascara="nome" maxlength="100" formControlName="nome" placeholder="Digite seu nome" autocomplete="name">
            @if (erro('nome'); as e) { <small class="err">{{ e }}</small> }
          </div>
        }
        <div class="row2">
          <div class="field">
            <label for="co-email">E-mail <i>*</i></label>
            <input id="co-email" class="input" type="email" appMascara="email" maxlength="150" formControlName="email" placeholder="Digite seu e-mail" autocomplete="email">
            @if (erro('email'); as e) { <small class="err">{{ e }}</small> }
          </div>
          @if (!modoLogin()) {
            <div class="field">
              <label for="co-tel">Telefone <i>*</i></label>
              <input id="co-tel" class="input" appMascara="telefone" formControlName="telefone" placeholder="(71) 98765-4321" inputmode="tel" autocomplete="tel">
            @if (erro('telefone'); as e) { <small class="err">{{ e }}</small> }
            </div>
          } @else {
            <div class="field">
              <label for="co-senha-l">Senha <i>*</i></label>
              <input id="co-senha-l" class="input" type="password" maxlength="60" formControlName="senha" placeholder="Sua senha" autocomplete="current-password">
            @if (erro('senha'); as e) { <small class="err">{{ e }}</small> }
            </div>
          }
        </div>
        @if (!modoLogin()) {
          <div class="row2">
            <div class="field">
              <label for="co-cpf">CPF <i>*</i></label>
              <input id="co-cpf" class="input" appMascara="cpf" formControlName="cpf" placeholder="000.000.000-00" inputmode="numeric">
            @if (erro('cpf'); as e) { <small class="err">{{ e }}</small> }
            </div>
            <div class="field">
              <label for="co-senha">Crie uma senha <i>*</i></label>
              <input id="co-senha" class="input" type="password" maxlength="60" formControlName="senha" placeholder="Mínimo de 6 caracteres" autocomplete="new-password">
            @if (erro('senha'); as e) { <small class="err">{{ e }}</small> }
            </div>
          </div>
        }
      </div>
      <p class="hint">
        {{ modoLogin() ? 'Ainda não tem conta?' : 'Já comprou com a gente?' }}
        <button type="button" class="link" (click)="alternarModo.emit()">{{ modoLogin() ? 'Criar conta' : 'Entrar com e-mail e senha' }}</button>
      </p>
    }
  `,
  styles: [`
    h3 { font-size: 18px; margin-bottom: 18px; }
    .logado {
      padding: 16px;
      border-radius: 14px;
      border: 1px solid var(--line);
      background: rgba(7, 139, 255, .07);
    }
    .logado small { color: var(--amx-muted); }
    .link { color: var(--amx-blue); font-weight: 500; font-size: 13.5px; margin-top: 8px; }
    .link:hover { text-decoration: underline; }
    .hint { color: var(--amx-muted); font-size: 13.5px; }
    .hint .link { margin: 0 0 0 4px; }
  `]
})
export class DadosPessoaisComponent {
  readonly form = input.required<FormGroup>();
  readonly modoLogin = input(false);
  readonly cliente = input<Cliente | null>(null);
  readonly alternarModo = output<void>();
  readonly sair = output<void>();

  protected erro(campo: string): string {
    return mensagemCampo(this.form().get(campo));
  }
}
