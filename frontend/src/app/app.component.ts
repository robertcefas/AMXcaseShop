import { Component, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { ConfigService } from './core/services/config.service';
import { BottomNavComponent } from './shared/components/bottom-nav/bottom-nav.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { HeaderComponent } from './shared/components/header/header.component';
import { ToastComponent } from './shared/components/toast/toast.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent, BottomNavComponent, ToastComponent],
  template: `
    <app-header />
    <main>
      <router-outlet />
    </main>
    <app-footer />
    <app-bottom-nav />
    <app-toast />
  `
})
export class AppComponent implements OnInit {
  private readonly config = inject(ConfigService);

  constructor() {
    // Igual ao protótipo: cada troca de página volta ao topo
    // (mudanças só de filtro/busca, na mesma página, mantêm a rolagem)
    let caminhoAnterior = '';
    inject(Router)
      .events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe((e) => {
        const caminho = e.urlAfterRedirects.split(/[?#]/)[0];
        if (caminho !== caminhoAnterior) window.scrollTo({ top: 0, behavior: 'instant' });
        caminhoAnterior = caminho;
      });
  }

  ngOnInit(): void {
    // Contatos (WhatsApp/Instagram) vêm de GET /api/configuracoes/contato
    this.config.carregarContato();
  }
}
