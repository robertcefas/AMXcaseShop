import { Component } from '@angular/core';

@Component({
  selector: 'app-admin-estoque',
  standalone: true,
  template: `
    <section>
      <h1>Acompanhamento de Estoque</h1>
      <p>Painel administrativo de variações (SKU/IMEI), entradas, saídas e alertas de estoque mínimo.</p>
    </section>
  `
})
export class AdminEstoqueComponent {}
