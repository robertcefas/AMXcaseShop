import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConfigService } from '../../../core/services/config.service';
import { IconComponent, IconName } from '../icon/icon.component';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, IconComponent],
  template: `
    <footer>
      <div class="wrap">
        <div class="foot-top">
          <a routerLink="/home" class="logo"><img src="assets/logo/amx-case-logo.webp" alt="AMX Case"></a>

          <div class="slogan">Seu celular sempre <b>protegido!</b></div>

          <div class="foot-perks">
            @for (perk of perks; track perk.icon) {
              <div class="perk">
                <app-icon [name]="perk.icon" [size]="28" [stroke]="1.6" />
                <div>{{ perk.linha1 }}<br>{{ perk.linha2 }}</div>
              </div>
            }
          </div>

          <div class="social">
            <a [href]="config.instagramUrl()" target="_blank" rel="noopener" aria-label="Instagram">
              <app-icon name="instagram" />
            </a>
            <a [href]="config.whatsappUrl()" target="_blank" rel="noopener" aria-label="WhatsApp" [title]="config.whatsappDisplay()">
              <app-icon name="whatsapp" />
            </a>
            <span class="hash">#AmxCase</span>
          </div>
        </div>

        <p class="copy">© {{ ano }} AMX Case · Desenvolvido por Robert Cefas e Nilton Sacramento · <a routerLink="/admin/estoque">Área do lojista</a></p>
      </div>
    </footer>
  `,
  styles: [`
    footer {
      border-top: 1px solid rgba(255, 255, 255, .08);
      margin-top: 30px;
      background: rgba(0, 0, 0, .4);
    }
    .foot-top {
      display: flex;
      align-items: center;
      gap: 28px;
      padding: 30px 0;
      flex-wrap: wrap;
      justify-content: space-between;
    }
    .logo img { height: 64px; width: auto; display: block; }
    .slogan { font-size: 19px; }
    .slogan b {
      font-weight: 500;
      color: var(--amx-blue);
      font-family: "Brush Script MT", "Segoe Script", cursive;
      font-size: 24px;
    }
    .foot-perks { display: flex; gap: 26px; flex-wrap: wrap; }
    .perk { display: flex; align-items: center; gap: 12px; font-size: 13px; line-height: 1.25; }
    .perk app-icon { color: var(--amx-blue); }
    .social { display: flex; gap: 14px; align-items: center; }
    .social a { color: #fff; transition: .2s; }
    .social a:hover { color: var(--amx-blue); }
    .hash { color: var(--amx-blue); font-weight: 700; font-family: var(--amx-font-heading); }
    .copy { text-align: center; color: #6c778c; font-size: 12.5px; padding: 0 0 26px; }
    .copy a:hover { color: var(--amx-blue); }

    @media (max-width: 900px) {
      .foot-top { flex-direction: column; text-align: center; }
      .foot-perks { justify-content: center; gap: 16px; }
    }
  `]
})
export class FooterComponent {
  protected readonly config = inject(ConfigService);
  protected readonly ano = new Date().getFullYear();

  protected readonly perks: { icon: IconName; linha1: string; linha2: string }[] = [
    { icon: 'shield', linha1: 'Compra', linha2: 'Segura' },
    { icon: 'truck', linha1: 'Entrega', linha2: 'Rápida' },
    { icon: 'headset', linha1: 'Suporte', linha2: 'Especializado' },
    { icon: 'wrench', linha1: 'Assistência', linha2: 'Técnica' }
  ];
}
