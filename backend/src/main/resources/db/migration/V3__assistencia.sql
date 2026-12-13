CREATE TABLE servico_tecnico (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    descricao TEXT,
    preco_estimado DECIMAL(10, 2),
    prazo_estimado VARCHAR(60),
    ativo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE solicitacao_atendimento (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    servico_id BIGINT,
    nome_cliente VARCHAR(150) NOT NULL,
    telefone VARCHAR(25) NOT NULL,
    modelo_aparelho VARCHAR(120) NOT NULL,
    descricao_problema TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ABERTO',
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_solicitacao_servico FOREIGN KEY (servico_id) REFERENCES servico_tecnico (id)
);
