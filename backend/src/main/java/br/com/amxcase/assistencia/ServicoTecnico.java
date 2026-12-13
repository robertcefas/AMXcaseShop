package br.com.amxcase.assistencia;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "servico_tecnico")
public class ServicoTecnico {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(columnDefinition = "TEXT")
    private String descricao;

    @Column(name = "preco_estimado", precision = 10, scale = 2)
    private BigDecimal precoEstimado;

    @Column(name = "prazo_estimado", length = 60)
    private String prazoEstimado;

    @Column(nullable = false)
    private boolean ativo = true;

    public Long getId() { return id; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public BigDecimal getPrecoEstimado() { return precoEstimado; }
    public void setPrecoEstimado(BigDecimal precoEstimado) { this.precoEstimado = precoEstimado; }
    public String getPrazoEstimado() { return prazoEstimado; }
    public void setPrazoEstimado(String prazoEstimado) { this.prazoEstimado = prazoEstimado; }
    public boolean isAtivo() { return ativo; }
    public void setAtivo(boolean ativo) { this.ativo = ativo; }
}
