package br.com.amxcase.estoque;

import br.com.amxcase.catalogo.produto.Produto;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "variacao_produto")
public class VariacaoProduto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "produto_id", nullable = false)
    private Produto produto;

    @Column(nullable = false, unique = true, length = 80)
    private String sku;

    @Column(name = "modelo_celular", length = 100)
    private String modeloCelular;

    @Column(length = 60)
    private String cor;

    @Column(length = 40)
    private String armazenamento;

    @Column(unique = true, length = 30)
    private String imei;

    @Column(name = "quantidade_estoque", nullable = false)
    private Integer quantidadeEstoque = 0;

    @Column(name = "estoque_minimo", nullable = false)
    private Integer estoqueMinimo = 5;

    @Column(nullable = false)
    private boolean ativo = true;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm = Instant.now();

    public boolean isEstoqueBaixo() {
        return quantidadeEstoque <= estoqueMinimo;
    }

    public Long getId() { return id; }
    public Produto getProduto() { return produto; }
    public void setProduto(Produto produto) { this.produto = produto; }
    public String getSku() { return sku; }
    public void setSku(String sku) { this.sku = sku; }
    public String getModeloCelular() { return modeloCelular; }
    public void setModeloCelular(String modeloCelular) { this.modeloCelular = modeloCelular; }
    public String getCor() { return cor; }
    public void setCor(String cor) { this.cor = cor; }
    public String getArmazenamento() { return armazenamento; }
    public void setArmazenamento(String armazenamento) { this.armazenamento = armazenamento; }
    public String getImei() { return imei; }
    public void setImei(String imei) { this.imei = imei; }
    public Integer getQuantidadeEstoque() { return quantidadeEstoque; }
    public void setQuantidadeEstoque(Integer quantidadeEstoque) { this.quantidadeEstoque = quantidadeEstoque; }
    public Integer getEstoqueMinimo() { return estoqueMinimo; }
    public void setEstoqueMinimo(Integer estoqueMinimo) { this.estoqueMinimo = estoqueMinimo; }
    public boolean isAtivo() { return ativo; }
    public void setAtivo(boolean ativo) { this.ativo = ativo; }
    public Instant getCriadoEm() { return criadoEm; }
}
