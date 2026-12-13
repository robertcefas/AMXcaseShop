package br.com.amxcase.assistencia;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class AssistenciaIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void deveCadastrarServicoAbrirSolicitacaoEAtualizarStatus() throws Exception {
        String servicoJson = """
                {
                  "nome": "Troca de Tela",
                  "descricao": "Substituicao de tela original ou paralela",
                  "precoEstimado": 350.00,
                  "prazoEstimado": "1 dia util"
                }
                """;

        String servicoResp = mockMvc.perform(post("/api/admin/servicos")
                        .with(user("admin").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(servicoJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.nome").value("Troca de Tela"))
                .andReturn().getResponse().getContentAsString();

        long servicoId = objectMapper.readTree(servicoResp).get("id").asLong();

        // Cliente consulta servicos publicos e abre solicitacao sem precisar de login
        mockMvc.perform(get("/api/servicos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        String solResp = mockMvc.perform(post("/api/assistencia/solicitacoes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "servicoId": %d,
                                  "nomeCliente": "Carlos Silva",
                                  "telefone": "(71) 98888-7777",
                                  "modeloAparelho": "iPhone 13",
                                  "descricaoProblema": "Tela trincada apos queda"
                                }
                                """.formatted(servicoId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("ABERTO"))
                .andExpect(jsonPath("$.servicoNome").value("Troca de Tela"))
                .andReturn().getResponse().getContentAsString();

        long solId = objectMapper.readTree(solResp).get("id").asLong();

        // Admin lista e atualiza status
        mockMvc.perform(get("/api/admin/assistencia/solicitacoes")
                        .with(user("admin").roles("ADMIN")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        mockMvc.perform(patch("/api/admin/assistencia/solicitacoes/{id}/status", solId)
                        .with(user("admin").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"EM_ANALISE\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("EM_ANALISE"));
    }

    @Test
    @WithMockUser(roles = "CLIENTE")
    void deveBloquearListagemAdminDeSolicitacoesParaCliente() throws Exception {
        mockMvc.perform(get("/api/admin/assistencia/solicitacoes"))
                .andExpect(status().isForbidden());
    }
}
