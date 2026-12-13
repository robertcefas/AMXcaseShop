package br.com.amxcase.estoque;

import br.com.amxcase.catalogo.categoria.Categoria;
import br.com.amxcase.catalogo.categoria.CategoriaRepository;
import br.com.amxcase.catalogo.produto.Produto;
import br.com.amxcase.catalogo.produto.ProdutoRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class EstoqueIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CategoriaRepository categoriaRepository;

    @Autowired
    private ProdutoRepository produtoRepository;

    private Long produtoId;

    @BeforeEach
    void setup() {
        Categoria cat = new Categoria();
        cat.setNome("Celulares");
        cat.setSlug("celulares");
        cat = categoriaRepository.save(cat);

        Produto prod = new Produto();
        prod.setCategoria(cat);
        prod.setNome("iPhone 15 128GB");
        prod.setSlug("iphone-15-128gb");
        prod.setPreco(new BigDecimal("4899.00"));
        prod = produtoRepository.save(prod);
        produtoId = prod.getId();
    }

    @Test
    @WithMockUser(username = "admin@amxcase.com", roles = "ADMIN")
    void deveGerenciarVariacaoMovimentacoesEAlertas() throws Exception {
        String variacaoJson = """
                {
                  "produtoId": %d,
                  "sku": "CEL-IP15-128-PRT",
                  "modeloCelular": "iPhone 15",
                  "cor": "Preto",
                  "armazenamento": "128GB",
                  "imei": "359012345678901",
                  "estoqueInicial": 5,
                  "estoqueMinimo": 3
                }
                """.formatted(produtoId);

        String created = mockMvc.perform(post("/api/estoque/variacoes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(variacaoJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.sku").value("CEL-IP15-128-PRT"))
                .andExpect(jsonPath("$.quantidadeEstoque").value(5))
                .andExpect(jsonPath("$.estoqueBaixo").value(false))
                .andReturn().getResponse().getContentAsString();

        long variacaoId = objectMapper.readTree(created).get("variacaoId").asLong();

        // Baixa de 3 unidades (saldo vai para 2, abaixo do minimo 3)
        mockMvc.perform(post("/api/estoque/movimentacoes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "variacaoProdutoId": %d,
                                  "tipo": "SAIDA_VENDA",
                                  "quantidade": 3,
                                  "motivo": "Venda balcao"
                                }
                                """.formatted(variacaoId)))
                .andExpect(status().isNoContent());

        // Nao pode permitir saida maior que o saldo (2)
        mockMvc.perform(post("/api/estoque/movimentacoes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "variacaoProdutoId": %d,
                                  "tipo": "SAIDA_VENDA",
                                  "quantidade": 5,
                                  "motivo": "Tentativa invalida"
                                }
                                """.formatted(variacaoId)))
                .andExpect(status().isUnprocessableEntity());

        // Alerta de estoque baixo ativo
        mockMvc.perform(get("/api/estoque/alertas"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].sku").value("CEL-IP15-128-PRT"))
                .andExpect(jsonPath("$[0].quantidadeAtual").value(2));

        // Historico deve conter entrada inicial + saida
        mockMvc.perform(get("/api/estoque/movimentacoes").param("variacaoId", String.valueOf(variacaoId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].tipo").value("SAIDA_VENDA"))
                .andExpect(jsonPath("$[0].saldoNovo").value(2))
                .andExpect(jsonPath("$[1].tipo").value("ENTRADA"))
                .andExpect(jsonPath("$[1].saldoNovo").value(5));
    }

    @Test
    @WithMockUser(roles = "CLIENTE")
    void deveBloquearAcessoAoEstoqueParaCliente() throws Exception {
        mockMvc.perform(get("/api/estoque"))
                .andExpect(status().isForbidden());
    }
}
