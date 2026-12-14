import { Injectable, inject, signal } from '@angular/core';
import { Observable, concat, defaultIfEmpty, last, map, of, switchMap, tap, toArray } from 'rxjs';
import { Cliente } from '../models/cliente';
import {
  AuthResponse, CarrinhoApi, CriarPedidoRequest, EnderecoRequest, EnderecoResponse,
  OpcaoFrete, PedidoResponse, RegistroRequest
} from '../models/checkout';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';
import { ItemCarrinhoLocal } from './cart.service';

/**
 * Fluxo de compra integrado ao Spring Boot:
 * autenticação (JWT) → sincronização do carrinho → cupom → endereço → frete → pedido.
 */
@Injectable({ providedIn: 'root' })
export class CheckoutService {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);

  /** Cliente logado (GET /api/clientes/me). */
  readonly cliente = signal<Cliente | null>(null);

  // ---------- Autenticação ----------
  login(email: string, senha: string): Observable<AuthResponse> {
    return this.api.post<AuthResponse>('/auth/login', { email, senha }).pipe(tap((r) => this.aposAutenticar(r)));
  }

  registrar(dados: RegistroRequest): Observable<AuthResponse> {
    return this.api.post<AuthResponse>('/auth/register', dados).pipe(tap((r) => this.aposAutenticar(r)));
  }

  carregarCliente(): Observable<Cliente | null> {
    if (!this.auth.isAuthenticated()) return of(null);
    return this.api.get<Cliente>('/clientes/me').pipe(tap((c) => this.cliente.set(c)));
  }

  sair(): void {
    this.auth.logout();
    this.cliente.set(null);
  }

  private aposAutenticar(r: AuthResponse): void {
    this.auth.setToken(r.token);
    this.cliente.set({ id: r.clienteId, nome: r.nome, email: r.email, perfil: r.perfil });
  }

  // ---------- Frete ----------
  calcularFrete(cep: string): Observable<OpcaoFrete[]> {
    return this.api.post<OpcaoFrete[]>('/frete/calcular', { cep });
  }

  // ---------- Carrinho no servidor ----------
  obterCarrinho(): Observable<CarrinhoApi> {
    return this.api.get<CarrinhoApi>('/carrinho');
  }

  /**
   * Substitui o carrinho do servidor pelos itens locais e, se houver, aplica o cupom.
   * Retorna o resumo calculado pelo backend (subtotal, desconto, total).
   */
  sincronizarCarrinho(itens: ItemCarrinhoLocal[], cupom?: string | null): Observable<CarrinhoApi> {
    return this.obterCarrinho().pipe(
      // 1) remove o que estiver no carrinho do servidor
      switchMap((atual) =>
        concat(...atual.itens.map((i) => this.api.delete<CarrinhoApi>(`/carrinho/itens/${i.itemId}`))).pipe(
          toArray(),
          map(() => atual)
        )
      ),
      // 2) adiciona os itens locais, um por vez
      switchMap((atual) =>
        concat(
          ...itens.map((i) =>
            this.api.post<CarrinhoApi>('/carrinho/itens', { variacaoProdutoId: i.variacaoId, quantidade: i.quantidade })
          )
        ).pipe(defaultIfEmpty(atual), last())
      ),
      // 3) aplica o cupom informado no carrinho
      switchMap((resumo) => (cupom ? this.aplicarCupom(cupom) : of(resumo)))
    );
  }

  aplicarCupom(codigo: string): Observable<CarrinhoApi> {
    return this.api.post<CarrinhoApi>('/carrinho/cupom', { codigo });
  }

  // ---------- Endereço e pedido ----------
  criarEndereco(endereco: EnderecoRequest): Observable<EnderecoResponse> {
    return this.api.post<EnderecoResponse>('/clientes/me/enderecos', endereco);
  }

  criarPedido(pedido: CriarPedidoRequest): Observable<PedidoResponse> {
    return this.api.post<PedidoResponse>('/pedidos', pedido);
  }
}
