import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

export type ArtTipo = 'case' | 'film' | 'charger' | 'buds' | 'stand' | 'cable' | 'bank' | 'phone';

/** Paleta das capinhas ilustradas (igual ao protótipo). */
const PALETA: Record<string, [string, string]> = {
  preto: ['#2b2f38', '#0a0b0e'],
  azul: ['#2f7bff', '#0a2c8a'],
  branco: ['#f4f6fb', '#aeb7c9'],
  rosa: ['#ffb6cf', '#e8769f'],
  verde: ['#3ddc97', '#0f7a52'],
  roxo: ['#9b6bff', '#4c23b8'],
  vermelho: ['#ff5a6a', '#a8142a'],
  grafite: ['#5d6677', '#232833']
};

/** Ilustração padrão de cada categoria (slug da API → desenho SVG). */
const TIPO_POR_CATEGORIA: Record<string, ArtTipo> = {
  capinhas: 'case',
  peliculas: 'film',
  carregadores: 'charger',
  acessorios: 'bank',
  fones: 'buds',
  suportes: 'stand',
  cabos: 'cable',
  celulares: 'phone'
};

export function tipoDaCategoria(slug?: string | null): ArtTipo {
  return (slug && TIPO_POR_CATEGORIA[slug]) || 'case';
}

let contador = 0;

/**
 * Imagem do produto: usa a foto (`imagemUrl`) quando existe e carrega;
 * caso contrário, desenha a ilustração SVG fictícia do protótipo.
 *
 * Uso: <app-product-art [imagemUrl]="p.imagemUrl" [categoria]="p.categoriaSlug" [nome]="p.nome" />
 */
@Component({
  selector: 'app-product-art',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (mostrarFoto()) {
      <img class="phimg" [src]="imagemUrl()" [alt]="nome()" loading="lazy" (error)="falhou.set(true)">
    } @else {
      @switch (tipoFinal()) {
        @case ('case') {
          <svg viewBox="0 0 200 220" aria-hidden="true">
            <defs>
              <linearGradient [attr.id]="id" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" [attr.stop-color]="paleta()[0]"/><stop offset="1" [attr.stop-color]="paleta()[1]"/>
              </linearGradient>
              <linearGradient [attr.id]="id + 's'" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/>
              </linearGradient>
            </defs>
            <rect x="52" y="12" width="96" height="196" rx="22"
                  [attr.fill]="transparente() ? 'rgba(170,200,255,.10)' : url(id)"
                  [attr.stroke]="transparente() ? '#9fc4ff' : 'rgba(255,255,255,.28)'"
                  [attr.stroke-width]="transparente() ? 2.2 : 1.5"/>
            <rect x="52" y="12" width="96" height="196" rx="22" [attr.fill]="url(id + 's')"/>
            <rect x="60" y="20" width="46" height="46" rx="13" [attr.fill]="transparente() ? 'rgba(10,15,30,.55)' : 'rgba(0,0,0,.45)'" stroke="rgba(255,255,255,.3)"/>
            @for (l of lentes; track $index) {
              <circle [attr.cx]="l[0]" [attr.cy]="l[1]" r="8" fill="#0b0d12" stroke="#8a93a6" stroke-width="1.6"/>
              <circle [attr.cx]="l[0]" [attr.cy]="l[1]" r="4.4" fill="#18233b"/>
              <circle [attr.cx]="l[0] - 2" [attr.cy]="l[1] - 2" r="1.44" fill="#7fb5ff" opacity=".8"/>
            }
            <circle cx="124" cy="30" r="4" fill="#ffe9a8" opacity=".9"/>
            <path d="M100 118c9 0 14 6 14 11s-4 9-8 11c-1 1-2 1-3 0-5-2-10-5-10-11 0-5 4-11 7-11z" fill="#fff" [attr.opacity]="transparente() ? .35 : .18"/>
          </svg>
        }
        @case ('film') {
          <svg viewBox="0 0 200 220" aria-hidden="true">
            <defs>
              <linearGradient [attr.id]="id" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#bfe0ff" stop-opacity=".55"/><stop offset=".5" stop-color="#4a8bff" stop-opacity=".18"/><stop offset="1" stop-color="#bfe0ff" stop-opacity=".4"/>
              </linearGradient>
            </defs>
            <rect x="52" y="12" width="96" height="196" rx="20" fill="#0a1020" stroke="#2a3a55" stroke-width="2"/>
            <rect x="58" y="18" width="84" height="184" rx="15" [attr.fill]="url(id)" stroke="#8fc0ff" stroke-width="1.8"/>
            <path d="M64 24 L120 24 L64 120Z" fill="#fff" opacity=".18"/><path d="M142 90 L142 140 L100 202 L142 202Z" fill="#fff" opacity=".1"/>
            <rect x="86" y="25" width="28" height="8" rx="4" fill="#05070c"/>
            <rect x="68" y="40" width="64" height="9" rx="3" fill="#8fc0ff" opacity=".35"/><rect x="68" y="56" width="44" height="6" rx="3" fill="#8fc0ff" opacity=".22"/>
            <circle cx="146" cy="176" r="22" fill="#078BFF"/>
            <path d="m136 176 7 7 13-14" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        }
        @case ('charger') {
          <svg viewBox="0 0 200 220" aria-hidden="true">
            <defs>
              <linearGradient [attr.id]="id" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#b9c3d6"/></linearGradient>
            </defs>
            <rect x="82" y="22" width="9" height="28" rx="2" fill="#c9d1e0"/><rect x="109" y="22" width="9" height="28" rx="2" fill="#c9d1e0"/>
            <rect x="62" y="48" width="76" height="92" rx="16" [attr.fill]="url(id)"/>
            <rect x="62" y="48" width="76" height="92" rx="16" fill="none" stroke="#fff" stroke-opacity=".5"/>
            <rect x="86" y="118" width="28" height="9" rx="4.5" fill="#1b2236"/>
            <text x="100" y="96" text-anchor="middle" font-family="Poppins,sans-serif" font-weight="700" font-size="22" fill="#078BFF">{{ watts() }}W</text>
            <path d="M114 140c0 36-60 20-60 48s56 24 80 6" stroke="#e9eef8" stroke-width="7" fill="none" stroke-linecap="round"/>
            <rect x="128" y="186" width="26" height="16" rx="5" fill="#cfd7e6" transform="rotate(-30 141 194)"/>
          </svg>
        }
        @case ('buds') {
          <svg viewBox="0 0 200 220" aria-hidden="true">
            <defs>
              <linearGradient [attr.id]="id" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#b7c2d8"/></linearGradient>
            </defs>
            <rect x="48" y="112" width="104" height="82" rx="26" [attr.fill]="url(id)"/>
            <path d="M48 150h104" stroke="#9aa6bf" stroke-width="2"/><circle cx="100" cy="150" r="3.5" fill="#078BFF"/>
            <g [attr.fill]="url(id)" stroke="#c4cde0">
              <ellipse cx="74" cy="56" rx="19" ry="23" transform="rotate(-12 74 56)"/>
              <rect x="82" y="60" width="10" height="46" rx="5" transform="rotate(-12 87 83)"/>
              <ellipse cx="126" cy="56" rx="19" ry="23" transform="rotate(12 126 56)"/>
              <rect x="108" y="60" width="10" height="46" rx="5" transform="rotate(12 113 83)"/>
            </g>
          </svg>
        }
        @case ('stand') {
          <svg viewBox="0 0 200 220" aria-hidden="true">
            <defs>
              <linearGradient [attr.id]="id" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a5368"/><stop offset="1" stop-color="#171b26"/></linearGradient>
            </defs>
            <path d="M30 196h140l-12-22H42z" fill="#2c3342" stroke="#6b7690"/>
            <path d="M96 174 L112 118 L132 124 L116 178z" fill="#3a4357"/>
            <g transform="rotate(14 100 100)">
              <rect x="62" y="22" width="78" height="142" rx="14" [attr.fill]="url(id)" stroke="#8fa0c4" stroke-width="1.5"/>
              <rect x="67" y="27" width="68" height="132" rx="10" fill="#0e2a52"/>
              <rect x="67" y="27" width="68" height="132" rx="10" fill="#078BFF" opacity=".22"/>
              <rect x="88" y="31" width="26" height="6" rx="3" fill="#000"/>
              <circle cx="101" cy="94" r="16" fill="none" stroke="#6fb4ff" stroke-width="3" opacity=".7"/>
            </g>
          </svg>
        }
        @case ('cable') {
          <svg viewBox="0 0 200 220" aria-hidden="true">
            <path d="M52 52C140 40 150 98 100 112S50 176 138 172" stroke="#e8eefb" stroke-width="9" fill="none" stroke-linecap="round"/>
            <path d="M52 52C140 40 150 98 100 112S50 176 138 172" stroke="#078BFF" stroke-width="2" fill="none" stroke-dasharray="2 12" stroke-linecap="round"/>
            <rect x="36" y="38" width="26" height="22" rx="6" fill="#cdd6e8" transform="rotate(-10 49 49)"/>
            <rect x="41" y="44" width="16" height="9" rx="3" fill="#1b2236" transform="rotate(-10 49 49)"/>
            <rect x="136" y="160" width="32" height="24" rx="6" fill="#cdd6e8"/><rect x="168" y="167" width="10" height="10" rx="2" fill="#7e8aa5"/>
          </svg>
        }
        @case ('bank') {
          <svg viewBox="0 0 200 220" aria-hidden="true">
            <defs>
              <linearGradient [attr.id]="id" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a4357"/><stop offset="1" stop-color="#0f131c"/></linearGradient>
            </defs>
            <rect x="54" y="26" width="92" height="168" rx="20" [attr.fill]="url(id)" stroke="#8fa0c4" stroke-opacity=".5" stroke-width="1.5"/>
            <g fill="#078BFF"><circle cx="76" cy="58" r="5"/><circle cx="92" cy="58" r="5"/><circle cx="108" cy="58" r="5"/><circle cx="124" cy="58" r="5" opacity=".3"/></g>
            <text x="100" y="124" text-anchor="middle" font-family="Poppins,sans-serif" font-weight="700" font-size="26" fill="#fff">10000</text>
            <text x="100" y="144" text-anchor="middle" font-family="Poppins,sans-serif" font-size="12" fill="#AAB4C3">mAh</text>
            <rect x="86" y="166" width="28" height="9" rx="4.5" fill="#05070c"/>
          </svg>
        }
        @case ('phone') {
          <svg viewBox="0 0 200 220" aria-hidden="true">
            <defs>
              <linearGradient [attr.id]="id" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a5368"/><stop offset="1" stop-color="#10141d"/></linearGradient>
            </defs>
            <rect x="56" y="10" width="88" height="200" rx="20" [attr.fill]="url(id)" stroke="#9eb0d4" stroke-width="1.5"/>
            <rect x="62" y="16" width="76" height="188" rx="15" fill="#06142e"/>
            <rect x="62" y="16" width="76" height="188" rx="15" fill="#078BFF" opacity=".25"/>
            <rect x="86" y="22" width="28" height="8" rx="4" fill="#000"/>
            <circle cx="100" cy="110" r="22" fill="none" stroke="#6fb4ff" stroke-width="3" opacity=".7"/>
            <rect x="80" y="180" width="40" height="4" rx="2" fill="#8fc0ff" opacity=".4"/>
          </svg>
        }
      }
    }
  `,
  styles: [`
    :host { display: grid; place-items: center; width: 100%; height: 100%; }
    svg { width: 100%; height: 100%; }
    .phimg { width: 100%; height: 100%; object-fit: contain; }
  `]
})
export class ProductArtComponent {
  /** URL da foto real (opcional). */
  readonly imagemUrl = input<string | null | undefined>(null);
  /** Slug da categoria, usado para escolher o desenho quando não há foto. */
  readonly categoria = input<string | null | undefined>(null);
  /** Nome do produto (texto alternativo e potência do carregador). */
  readonly nome = input<string>('');
  /** Força um desenho específico (ex.: banners). */
  readonly tipo = input<ArtTipo | null>(null);
  /** Cor da capinha ilustrada (preto, azul, rosa...). */
  readonly cor = input<string>('preto');
  readonly transparente = input<boolean>(false);
  /** Ignora a foto e usa sempre a ilustração. */
  readonly somenteIlustracao = input<boolean>(false);

  protected readonly falhou = signal(false);
  protected readonly id = `amx-art-${++contador}`;
  protected readonly lentes: [number, number][] = [[75, 34], [75, 54], [94, 44]];

  protected readonly mostrarFoto = computed(
    () => !!this.imagemUrl() && !this.falhou() && !this.somenteIlustracao()
  );
  protected readonly tipoFinal = computed(() => this.tipo() ?? tipoDaCategoria(this.categoria()));
  protected readonly paleta = computed(() => PALETA[this.cor()] ?? PALETA['preto']);
  protected readonly watts = computed(() => {
    const m = this.nome().match(/(\d+)\s*W\b/i);
    return m ? m[1] : '20';
  });

  protected url(id: string): string {
    return `url(#${id})`;
  }
}
