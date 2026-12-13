package br.com.amxcase.cliente;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class ClienteIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void deveRegistrarAutenticarECadastrarEnderecosComJwt() throws Exception {
        String registerJson = """
                {
                  "nome": "Ana Paula",
                  "email": "ana@amxcase.com",
                  "senha": "segredo123",
                  "telefone": "(71) 99999-0000"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.perfil").value("CLIENTE"));

        // Nao permite e-mail duplicado
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerJson))
                .andExpect(status().isUnprocessableEntity());

        // Senha incorreta retorna 401
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"ana@amxcase.com\",\"senha\":\"errada\"}"))
                .andExpect(status().isUnauthorized());

        // Login valido retorna token JWT
        String loginResponse = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"ana@amxcase.com\",\"senha\":\"segredo123\"}"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();

        String token = objectMapper.readTree(loginResponse).get("token").asText();

        // Acesso autenticado ao perfil
        mockMvc.perform(get("/api/clientes/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Ana Paula"))
                .andExpect(jsonPath("$.email").value("ana@amxcase.com"));

        // Cadastra 2 enderecos, o segundo marcado como principal
        String end1Resp = mockMvc.perform(post("/api/clientes/me/enderecos")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "cep": "40010-000",
                                  "logradouro": "Av. Sete de Setembro",
                                  "numero": "100",
                                  "bairro": "Centro",
                                  "cidade": "Salvador",
                                  "estado": "ba",
                                  "principal": true
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.estado").value("BA"))
                .andExpect(jsonPath("$.principal").value(true))
                .andReturn().getResponse().getContentAsString();

        long end1Id = objectMapper.readTree(end1Resp).get("id").asLong();

        mockMvc.perform(post("/api/clientes/me/enderecos")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "cep": "41820-021",
                                  "logradouro": "Av. Tancredo Neves",
                                  "numero": "500",
                                  "bairro": "Caminho das Arvores",
                                  "cidade": "Salvador",
                                  "estado": "BA",
                                  "principal": true
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.principal").value(true));

        // O segundo deve estar primeiro como principal e o primeiro desmarcado
        mockMvc.perform(get("/api/clientes/me/enderecos")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].numero").value("500"))
                .andExpect(jsonPath("$[0].principal").value(true))
                .andExpect(jsonPath("$[1].principal").value(false));

        // Remove o primeiro endereco
        mockMvc.perform(delete("/api/clientes/me/enderecos/{id}", end1Id)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
    }

    @Test
    void deveBloquearAcessoAoPerfilSemToken() throws Exception {
        mockMvc.perform(get("/api/clientes/me"))
                .andExpect(status().isForbidden());
    }
}
