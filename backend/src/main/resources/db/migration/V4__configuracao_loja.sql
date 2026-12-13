CREATE TABLE configuracao_loja (
    chave VARCHAR(80) PRIMARY KEY,
    valor VARCHAR(255) NOT NULL,
    descricao VARCHAR(255),
    atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO configuracao_loja (chave, valor, descricao) VALUES
('whatsapp_numero', '5571983029497', 'Número oficial do WhatsApp da loja (DDI + DDD + número)'),
('whatsapp_exibicao', '(71) 98302-9497', 'Número formatado para exibição no site'),
('instagram_url', 'https://instagram.com/amx.case', 'Link oficial do Instagram da loja');
