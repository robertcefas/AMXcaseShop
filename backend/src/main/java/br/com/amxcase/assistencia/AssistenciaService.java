package br.com.amxcase.assistencia;

import br.com.amxcase.assistencia.dto.*;
import br.com.amxcase.shared.exception.BusinessException;
import br.com.amxcase.shared.exception.NotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class AssistenciaService {

    private static final Set<String> STATUS_VALIDOS = Set.of(
            "ABERTO", "EM_ANALISE", "ORCAMENTO_ENVIADO", "CONCLUIDO", "CANCELADO"
    );

    private final ServicoTecnicoRepository servicoRepository;
    private final SolicitacaoAtendimentoRepository solicitacaoRepository;

    public AssistenciaService(
            ServicoTecnicoRepository servicoRepository,
            SolicitacaoAtendimentoRepository solicitacaoRepository
    ) {
        this.servicoRepository = servicoRepository;
        this.solicitacaoRepository = solicitacaoRepository;
    }

    @Transactional(readOnly = true)
    public List<ServicoTecnicoResponse> listarServicosAtivos() {
        return servicoRepository.findByAtivoTrueOrderByNomeAsc().stream()
                .map(this::toServicoResponse)
                .toList();
    }

    @Transactional
    public ServicoTecnicoResponse criarServico(ServicoTecnicoRequest request) {
        ServicoTecnico servico = new ServicoTecnico();
        servico.setNome(request.nome().trim());
        servico.setDescricao(request.descricao());
        servico.setPrecoEstimado(request.precoEstimado());
        servico.setPrazoEstimado(request.prazoEstimado());
        servico.setAtivo(true);
        return toServicoResponse(servicoRepository.save(servico));
    }

    @Transactional
    public SolicitacaoResponse abrirSolicitacao(SolicitacaoRequest request) {
        ServicoTecnico servico = null;
        if (request.servicoId() != null) {
            servico = servicoRepository.findById(request.servicoId())
                    .filter(ServicoTecnico::isAtivo)
                    .orElseThrow(() -> new NotFoundException("Serviço técnico não encontrado"));
        }

        SolicitacaoAtendimento solicitacao = new SolicitacaoAtendimento();
        solicitacao.setServico(servico);
        solicitacao.setNomeCliente(request.nomeCliente().trim());
        solicitacao.setTelefone(request.telefone().trim());
        solicitacao.setModeloAparelho(request.modeloAparelho().trim());
        solicitacao.setDescricaoProblema(request.descricaoProblema().trim());
        solicitacao.setStatus("ABERTO");

        return toSolicitacaoResponse(solicitacaoRepository.save(solicitacao));
    }

    @Transactional(readOnly = true)
    public List<SolicitacaoResponse> listarSolicitacoes() {
        return solicitacaoRepository.listarTodasOrdenadas().stream()
                .map(this::toSolicitacaoResponse)
                .toList();
    }

    @Transactional
    public SolicitacaoResponse atualizarStatus(Long id, String status) {
        if (status == null || status.isBlank()) {
            throw new BusinessException("Informe o novo status");
        }
        String normalizado = status.trim().toUpperCase(Locale.ROOT);
        if (!STATUS_VALIDOS.contains(normalizado)) {
            throw new BusinessException("Status inválido: " + status);
        }

        SolicitacaoAtendimento solicitacao = solicitacaoRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Solicitação não encontrada"));
        solicitacao.setStatus(normalizado);
        return toSolicitacaoResponse(solicitacaoRepository.save(solicitacao));
    }

    private ServicoTecnicoResponse toServicoResponse(ServicoTecnico s) {
        return new ServicoTecnicoResponse(
                s.getId(),
                s.getNome(),
                s.getDescricao(),
                s.getPrecoEstimado(),
                s.getPrazoEstimado(),
                s.isAtivo()
        );
    }

    private SolicitacaoResponse toSolicitacaoResponse(SolicitacaoAtendimento s) {
        return new SolicitacaoResponse(
                s.getId(),
                s.getServico() != null ? s.getServico().getId() : null,
                s.getServico() != null ? s.getServico().getNome() : null,
                s.getNomeCliente(),
                s.getTelefone(),
                s.getModeloAparelho(),
                s.getDescricaoProblema(),
                s.getStatus(),
                s.getCriadoEm()
        );
    }
}
