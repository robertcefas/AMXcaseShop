import { Component } from '@angular/core';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-footer',
  standalone: true,
  template: `
    <footer class="amx-footer">
      <span>AMX Case — Capas, Celulares e Assistência Técnica</span>
      <div>
        <a [href]="instagramUrl" target="_blank" rel="noopener">Instagram</a>
        <a [href]="whatsappUrl" target="_blank" rel="noopener">WhatsApp {{ whatsappDisplay }}</a>
      </div>
    </footer>
  `,
  styles: [`
    .amx-footer { display: flex; justify-content: space-between; padding: 1.5rem 2rem; border-top: 1px solid #17243A; color: #AAB4C3; }
    div { display: flex; gap: 1rem; }
    a { color: #078BFF; text-decoration: none; }
  `]
})
export class FooterComponent {
  readonly instagramUrl = environment.instagramUrl;
  readonly whatsappUrl = environment.whatsappUrl;
  readonly whatsappDisplay = environment.whatsappDisplay;
}
