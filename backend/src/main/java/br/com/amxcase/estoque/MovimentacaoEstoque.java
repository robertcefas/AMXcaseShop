package br.com.amxcase.estoque;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "movimentacao_estoque")
public class MovimentacaoEstoque {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "variacao_produto_id", nullable = false)
    private VariacaoProduto variacaoProduto;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private TipoMovimentacao tipo;

    @Column(nullable = false)
    private Integer quantidade;

    @Column(name = "saldo_anterior", nullable = false)
    private Integer saldoAnterior;

    @Column(name = "saldo_novo", nullable = false)
    private Integer saldoNovo;

    private String motivo;

    @Column(name = "referencia_pedido_id")
    private Long referenciaPedidoId;

    @Column(length = 120)
    private String responsavel;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm = Instant.now();

    public Long getId() { return id; }
    public VariacaoProduto getVariacaoProduto() { return variacaoProduto; }
    public void setVariacaoProduto(VariacaoProduto variacaoProduto) { this.variacaoProduto = variacaoProduto; }
    public TipoMovimentacao getTipo() { return tipo; }
    public void setTipo(TipoMovimentacao tipo) { this.tipo = tipo; }
    public Integer getQuantidade() { return quantidade; }
    public void setQuantidade(Integer quantidade) { this.quantidade = quantidade; }
    public Integer getSaldoAnterior() { return saldoAnterior; }
    public void setSaldoAnterior(Integer saldoAnterior) { this.saldoAnterior = saldoAnterior; }
    public Integer getSaldoNovo() { return saldoNovo; }
    public void setSaldoNovo(Integer saldoNovo) { this.saldoNovo = saldoNovo; }
    public String getMotivo() { return motivo; }
    public void setMotivo(String motivo) { this.motivo = motivo; }
    public Long getReferenciaPedidoId() { return referenciaPedidoId; }
    public void setReferenciaPedidoId(Long referenciaPedidoId) { this.referenciaPedidoId = referenciaPedidoId; }
    public String getResponsavel() { return responsavel; }
    public void setResponsavel(String responsavel) { this.responsavel = responsavel; }
    public Instant getCriadoEm() { return criadoEm; }
}
