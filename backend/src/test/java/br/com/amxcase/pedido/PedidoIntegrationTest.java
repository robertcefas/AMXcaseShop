package br.com.amxcase.pedido;

import br.com.amxcase.catalogo.categoria.Categoria;
import br.com.amxcase.catalogo.categoria.CategoriaRepository;
import br.com.amxcase.catalogo.produto.Produto;
import br.com.amxcase.catalogo.produto.ProdutoRepository;
import br.com.amxcase.estoque.MovimentacaoEstoqueRepository;
import br.com.amxcase.estoque.TipoMovimentacao;
import br.com.amxcase.estoque.VariacaoProduto;
import br.com.amxcase.estoque.VariacaoProdutoRepository;
import br.com.amxcase.pedido.cupom.Cupom;
import br.com.amxcase.pedido.cupom.CupomRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class PedidoIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CategoriaRepository categoriaRepository;

    @Autowired
    private ProdutoRepository produtoRepository;

    @Autowired
    private VariacaoProdutoRepository variacaoRepository;

    @Autowired
    private MovimentacaoEstoqueRepository movimentacaoRepository;

    @Autowired
    private CupomRepository cupomRepository;

    private Long variacaoId;

    @BeforeEach
    void setup() {
        Categoria cat = new Categoria();
        cat.setNome("Capinhas");
        cat.setSlug("capinhas");
        cat = categoriaRepository.save(cat);

        Produto prod = new Produto();
        prod.setCategoria(cat);
        prod.setNome("Capa Silicone MagSafe");
        prod.setSlug("capa-silicone-magsafe");
        prod.setPreco(new BigDecimal("100.00"));
        prod = produtoRepository.save(prod);

        VariacaoProduto var = new VariacaoProduto();
        var.setProduto(prod);
        var.setSku("CAP-MS-IP15-PRT");
        var.setModeloCelular("iPhone 15");
        var.setCor("Preto");
        var.setQuantidadeEstoque(10);
        var.setEstoqueMinimo(2);
        var = variacaoRepository.save(var);
        variacaoId = var.getId();

        Cupom cupom = new Cupom();
        cupom.setCodigo("AMX10");
        cupom.setPercentualDesconto(new BigDecimal("10.00"));
        cupom.setValorMinimoPedido(new BigDecimal("50.00"));
        cupomRepository.save(cupom);
    }

    @Test
    void deveCalcularFreteGerenciarCarrinhoFinalizarECancelarComEstoque() throws Exception {
        // Calculo de frete publico
        mockMvc.perform(post("/api/frete/calcular")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"cep\":\"40010-000\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(3)));

        // Registra cliente e obtem JWT
        String regResp = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"Joao\",\"email\":\"joao@amxcase.com\",\"senha\":\"123456\"}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String token = objectMapper.readTree(regResp).get("token").asText();

        // Impede adicionar acima do estoque (10)
        mockMvc.perform(post("/api/carrinho/itens")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"variacaoProdutoId\":%d,\"quantidade\":15}".formatted(variacaoId)))
                .andExpect(status().isUnprocessableEntity());

        // Adiciona 2 unidades
        String cartResp = mockMvc.perform(post("/api/carrinho/itens")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"variacaoProdutoId\":%d,\"quantidade\":2}".formatted(variacaoId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.subtotal").value(200.00))
                .andReturn().getResponse().getContentAsString();
        long itemId = objectMapper.readTree(cartResp).get("itens").get(0).get("itemId").asLong();

        // Atualiza para 3 unidades e aplica cupom AMX10 (10% de 300 = 30 -> total 270)
        mockMvc.perform(put("/api/carrinho/itens/{itemId}", itemId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"quantidade\":3}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.subtotal").value(300.00));

        mockMvc.perform(post("/api/carrinho/cupom")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"codigo\":\"AMX10\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valorDesconto").value(30.00))
                .andExpect(jsonPath("$.total").value(270.00));

        // Finaliza compra (RETIRADA + PIX)
        String pedidoResp = mockMvc.perform(post("/api/pedidos")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tipoFrete\":\"RETIRADA\",\"formaPagamento\":\"PIX\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("AGUARDANDO_PAGAMENTO"))
                .andExpect(jsonPath("$.valorDesconto").value(30.00))
                .andExpect(jsonPath("$.valorTotal").value(270.00))
                .andReturn().getResponse().getContentAsString();
        long pedidoId = objectMapper.readTree(pedidoResp).get("id").asLong();

        // Carrinho deve estar vazio
        mockMvc.perform(get("/api/carrinho")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.itens", hasSize(0)));

        // Estoque deve ter caido de 10 para 7 e gerado movimentacao SAIDA_VENDA
        VariacaoProduto aposVenda = variacaoRepository.findById(variacaoId).orElseThrow();
        assertThat(aposVenda.getQuantidadeEstoque()).isEqualTo(7);
        assertThat(movimentacaoRepository.buscarHistorico(variacaoId))
                .anyMatch(m -> m.getTipo() == TipoMovimentacao.SAIDA_VENDA
                        && m.getReferenciaPedidoId().equals(pedidoId)
                        && m.getSaldoNovo() == 7);

        // Cancela pedido e verifica devolucao automatica ao estoque (7 -> 10)
        mockMvc.perform(post("/api/pedidos/{id}/cancelar", pedidoId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELADO"));

        VariacaoProduto aposCancelamento = variacaoRepository.findById(variacaoId).orElseThrow();
        assertThat(aposCancelamento.getQuantidadeEstoque()).isEqualTo(10);
        assertThat(movimentacaoRepository.buscarHistorico(variacaoId))
                .anyMatch(m -> m.getTipo() == TipoMovimentacao.DEVOLUCAO
                        && m.getReferenciaPedidoId().equals(pedidoId)
                        && m.getSaldoNovo() == 10);
    }
}
