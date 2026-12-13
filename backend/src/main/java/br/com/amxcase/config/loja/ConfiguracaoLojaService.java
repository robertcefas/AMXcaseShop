package br.com.amxcase.config.loja;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ConfiguracaoLojaService {

    private static final String CHAVE_WHATSAPP_NUMERO = "whatsapp_numero";
    private static final String CHAVE_WHATSAPP_EXIBICAO = "whatsapp_exibicao";
    private static final String CHAVE_INSTAGRAM_URL = "instagram_url";

    private final ConfiguracaoLojaRepository repository;

    public ConfiguracaoLojaService(ConfiguracaoLojaRepository repository) {
        this.repository = repository;
    }

    public ContatoLojaDto obterContato() {
        Map<String, String> valores = repository.findAll().stream()
                .collect(Collectors.toMap(ConfiguracaoLoja::getChave, ConfiguracaoLoja::getValor));

        return new ContatoLojaDto(
                valores.getOrDefault(CHAVE_WHATSAPP_NUMERO, "5571983029497"),
                valores.getOrDefault(CHAVE_WHATSAPP_EXIBICAO, "(71) 98302-9497"),
                valores.getOrDefault(CHAVE_INSTAGRAM_URL, "https://instagram.com/amx.case")
        );
    }

    @Transactional
    public ContatoLojaDto atualizarContato(ContatoLojaDto dto) {
        salvar(CHAVE_WHATSAPP_NUMERO, dto.whatsappNumero().replaceAll("\\D", ""));
        salvar(CHAVE_WHATSAPP_EXIBICAO, dto.whatsappExibicao());
        salvar(CHAVE_INSTAGRAM_URL, dto.instagramUrl());
        return obterContato();
    }

    private void salvar(String chave, String valor) {
        ConfiguracaoLoja config = repository.findById(chave).orElseGet(() -> {
            ConfiguracaoLoja nova = new ConfiguracaoLoja();
            nova.setChave(chave);
            return nova;
        });
        config.setValor(valor);
        config.setAtualizadoEm(Instant.now());
        repository.save(config);
    }
}
