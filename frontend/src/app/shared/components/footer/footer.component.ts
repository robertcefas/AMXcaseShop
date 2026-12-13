import { Component, OnInit, inject } from '@angular/core';
import { ConfigService } from '../../../core/services/config.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  template: `
    <footer class="amx-footer">
      <span>AMX Case — Capas, Celulares e Assistência Técnica</span>
      <div>
        <a [href]="config.instagramUrl()" target="_blank" rel="noopener">Instagram</a>
        <a [href]="config.whatsappUrl()" target="_blank" rel="noopener">WhatsApp {{ config.whatsappDisplay() }}</a>
      </div>
    </footer>
  `,
  styles: [`
    .amx-footer { display: flex; justify-content: space-between; padding: 1.5rem 2rem; border-top: 1px solid #17243A; color: #AAB4C3; }
    div { display: flex; gap: 1rem; }
    a { color: #078BFF; text-decoration: none; }
  `]
})
export class FooterComponent implements OnInit {
  readonly config = inject(ConfigService);

  ngOnInit(): void {
    this.config.carregarContato();
  }
}
