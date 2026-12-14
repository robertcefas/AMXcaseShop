package br.com.amxcase.assistencia;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "solicitacao_atendimento")
public class SolicitacaoAtendimento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "servico_id")
    private ServicoTecnico servico;

    @Column(name = "nome_cliente", nullable = false, length = 150)
    private String nomeCliente;

    @Column(nullable = false, length = 25)
    private String telefone;

    @Column(name = "modelo_aparelho", nullable = false, length = 120)
    private String modeloAparelho;

    @Column(name = "descricao_problema", nullable = false, columnDefinition = "TEXT")
    private String descricaoProblema;

    @Column(nullable = false, length = 30)
    private String status = "ABERTO";

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm = Instant.now();

    public Long getId() { return id; }
    public ServicoTecnico getServico() { return servico; }
    public void setServico(ServicoTecnico servico) { this.servico = servico; }
    public String getNomeCliente() { return nomeCliente; }
    public void setNomeCliente(String nomeCliente) { this.nomeCliente = nomeCliente; }
    public String getTelefone() { return telefone; }
    public void setTelefone(String telefone) { this.telefone = telefone; }
    public String getModeloAparelho() { return modeloAparelho; }
    public void setModeloAparelho(String modeloAparelho) { this.modeloAparelho = modeloAparelho; }
    public String getDescricaoProblema() { return descricaoProblema; }
    public void setDescricaoProblema(String descricaoProblema) { this.descricaoProblema = descricaoProblema; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getCriadoEm() { return criadoEm; }
}
