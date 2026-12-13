package br.com.amxcase.catalogo;

import com.fasterxml.jackson.databind.JsonNode;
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

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class CatalogoIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void deveCriarCategoriaProdutosEFiltrarCatalogo() throws Exception {
        String catJson = """
                {
                  "nome": "Capinhas",
                  "descricao": "Capas protetoras"
                }
                """;

        String catResponse = mockMvc.perform(post("/api/admin/categorias")
                        .with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user("admin").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(catJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.slug").value("capinhas"))
                .andReturn().getResponse().getContentAsString();

        long categoriaId = objectMapper.readTree(catResponse).get("id").asLong();

        String prod1 = """
                {
                  "categoriaId": %d,
                  "nome": "Capa MagSafe Premium",
                  "marca": "AMX",
                  "preco": 89.90,
                  "precoPromocional": 59.90,
                  "emPromocao": true,
                  "destaque": true
                }
                """.formatted(categoriaId);

        String prod2 = """
                {
                  "categoriaId": %d,
                  "nome": "Capa Transparente Basica",
                  "marca": "AMX",
                  "preco": 49.90,
                  "emPromocao": false
                }
                """.formatted(categoriaId);

        String p1Resp = mockMvc.perform(post("/api/admin/produtos")
                        .with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user("admin").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(prod1))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        JsonNode p1Node = objectMapper.readTree(p1Resp);

        mockMvc.perform(post("/api/admin/produtos")
                        .with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user("admin").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(prod2))
                .andExpect(status().isCreated());

        // Filtro por categoria + ordenacao menor preco
        mockMvc.perform(get("/api/produtos")
                        .param("categoria", "capinhas")
                        .param("ordem", "menor"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].nome").value("Capa Transparente Basica"))
                .andExpect(jsonPath("$[1].nome").value("Capa MagSafe Premium"));

        // Promocoes
        mockMvc.perform(get("/api/produtos/promocoes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].nome").value("Capa MagSafe Premium"));

        // Detalhe do produto
        mockMvc.perform(get("/api/produtos/{id}", p1Node.get("id").asLong()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.slug").value("capa-magsafe-premium"));
    }

    @Test
    @WithMockUser(roles = "CLIENTE")
    void deveBloquearCriacaoDeCategoriaParaCliente() throws Exception {
        mockMvc.perform(post("/api/admin/categorias")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"Peliculas\"}"))
                .andExpect(status().isForbidden());
    }
}
