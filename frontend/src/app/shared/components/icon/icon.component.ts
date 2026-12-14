import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type IconName =
  | 'arrow' | 'chev' | 'shield' | 'truck' | 'headset' | 'wrench' | 'trash' | 'plus' | 'minus'
  | 'bag' | 'check' | 'lock' | 'screen' | 'battery' | 'plug' | 'spark' | 'dots' | 'search'
  | 'user' | 'cart' | 'menu' | 'close' | 'home' | 'grid' | 'flame' | 'tool'
  | 'instagram' | 'whatsapp' | 'youtube' | 'tiktok' | 'box' | 'alert';

/** Espessura de traço padrão de cada ícone, igual ao protótipo. */
const STROKE: Partial<Record<IconName, number>> = {
  arrow: 2.2, chev: 2.6, plus: 2.4, minus: 2.4, check: 2.4, search: 2.2, bag: 1.3,
  lock: 1.8, user: 1.6, cart: 1.7, menu: 2, close: 2, home: 1.9, grid: 1.8, flame: 1.8,
  tool: 1.8, instagram: 1.8, whatsapp: 1.8, youtube: 1.8, tiktok: 1.9
};

/**
 * Ícones SVG do protótipo AMX Case como componente reutilizável.
 * Uso: <app-icon name="arrow" [size]="18" />
 */
@Component({
  selector: 'app-icon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" [attr.stroke-width]="strokeWidth()"
         stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
      @switch (name()) {
        @case ('arrow') { <path d="M5 12h14M13 6l6 6-6 6"/> }
        @case ('chev') { <path d="m9 6 6 6-6 6"/> }
        @case ('shield') { <path d="M12 3 4 6v6c0 4.5 3.2 8 8 9 4.8-1 8-4.5 8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/> }
        @case ('truck') { <path d="M2 6h11v10H2zM13 9h4l3 3v4h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/><path d="M4 9H1M5 12H2"/> }
        @case ('headset') { <path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/><path d="M19 19c0 1.7-2 2.5-5 2.5"/> }
        @case ('wrench') { <path d="M14.7 6.3a4 4 0 0 0 5 5.2L21 13l-3 3-1.5-1.5-9 9-1-1 9-9L14 11a4 4 0 0 1 .7-4.7z" transform="translate(-1 -3) scale(.95)"/> }
        @case ('trash') { <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/> }
        @case ('plus') { <path d="M12 5v14M5 12h14"/> }
        @case ('minus') { <path d="M5 12h14"/> }
        @case ('bag') { <path d="M3 4h2.5l2.2 11h10.6l2-8H7"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/> }
        @case ('check') { <path d="m5 12.5 4.5 4.5L19 7.5"/> }
        @case ('lock') { <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" fill="currentColor" fill-opacity=".2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/> }
        @case ('screen') { <rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="m10 8 2 3-2 3 3 3"/> }
        @case ('battery') { <rect x="3" y="7" width="16" height="10" rx="2.5"/><path d="M21 10.5v3M12 9.5 9.5 12H13l-2.5 2.5"/> }
        @case ('plug') { <path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/> }
        @case ('spark') { <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 17l.7 1.8 1.8.7-1.8.7L19 22l-.7-1.8-1.8-.7 1.8-.7z"/> }
        @case ('dots') { <circle cx="6" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18" cy="12" r="1.5"/><rect x="3" y="4" width="18" height="16" rx="4"/> }
        @case ('search') { <circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/> }
        @case ('user') { <circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/> }
        @case ('cart') { <path d="M3 4h2.5l2.2 11h10.6l2-8H7"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/> }
        @case ('menu') { <path d="M4 7h16M4 12h16M4 17h16"/> }
        @case ('close') { <path d="M6 6l12 12M18 6 6 18"/> }
        @case ('home') { <path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="currentColor" fill-opacity=".15"/> }
        @case ('grid') { <rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/> }
        @case ('flame') { <path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 2.5 1.5 2.5C10 8 11 5.5 12 3z"/> }
        @case ('tool') { <path d="M14.5 6.5a4 4 0 0 0 5 5L21 13l-2 2-1.5-1.5-8 8a2 2 0 0 1-3-3l8-8L13 9z" transform="scale(.9) translate(1 0)"/> }
        @case ('instagram') { <rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor"/> }
        @case ('whatsapp') { <path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.6z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.3-2-1-.8.7c-.8-.3-1.7-1.2-2-2l.7-.8-1-2z"/> }
        @case ('youtube') { <rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="m10 9.5 5 2.5-5 2.5z" fill="currentColor"/> }
        @case ('tiktok') { <path d="M14 3v12.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.4 2.6 2 4.2 5 4.5"/> }
        @case ('box') { <path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/> }
        @case ('alert') { <path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17.5v.01"/> }
      }
    </svg>
  `,
  styles: [`:host { display: inline-flex; flex: none; line-height: 0; }`]
})
export class IconComponent {
  readonly name = input.required<IconName>();
  readonly size = input<number>(24);
  readonly stroke = input<number | undefined>(undefined);

  protected readonly strokeWidth = computed(() => this.stroke() ?? STROKE[this.name()] ?? 1.7);
}
