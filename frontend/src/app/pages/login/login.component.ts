import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CheckoutService } from '../../core/services/checkout.service';
import { mensagemErro } from '../../core/utils/mensagem-erro';
import { validarEmail } from '../../core/utils/validadores';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { MascaraDirective } from '../../shared/directives/mascara.directive';
import { ToastService } from '../../shared/services/toast.service';

/**
 * Login único (botão "Entrar" do topo).
 * ADMIN vai para o painel de estoque; CLIENTE volta para a loja já conectado.
 */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, IconComponent, MascaraDirective],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  private readonly checkout = inject(CheckoutService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly voltar = inject(ActivatedRoute).snapshot.queryParamMap.get('voltar') ?? '';

  /** Veio de uma tela do lojista (ex.: /admin/estoque sem login). */
  protected readonly areaLojista = this.voltar.startsWith('/admin');

  protected readonly enviando = signal(false);
  protected readonly erro = signal('');

  protected readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, validarEmail]],
    senha: ['', Validators.required]
  });

  protected entrar(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.erro.set(this.form.controls.email.hasError('email') ? 'E-mail inválido.' : 'Informe e-mail e senha.');
      return;
    }
    this.erro.set('');
    this.enviando.set(true);
    const { email, senha } = this.form.getRawValue();
    this.checkout.login(email.trim(), senha).subscribe({
      next: (r) => {
        this.enviando.set(false);
        if (r.perfil === 'ADMIN') {
          this.router.navigateByUrl(this.areaLojista ? this.voltar : '/admin/estoque');
          return;
        }
        if (this.areaLojista) {
          // Cliente tentando abrir o painel: não fica conectado como lojista
          this.checkout.sair();
          this.erro.set('Esta área é exclusiva para a equipe da loja.');
          return;
        }
        this.toast.mostrar(`Olá, ${r.nome.split(' ')[0]}! Você está conectado ✓`);
        this.router.navigateByUrl(this.voltar.startsWith('/') ? this.voltar : '/home');
      },
      error: (err) => {
        this.enviando.set(false);
        this.erro.set(
          err?.status === 401 || err?.status === 403 || err?.status === 422
            ? 'E-mail ou senha inválidos.'
            : mensagemErro(err, 'Não foi possível entrar.')
        );
      }
    });
  }
}
