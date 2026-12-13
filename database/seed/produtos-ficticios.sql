-- Dados fictícios iniciais para testes locais (executar após migrations Flyway)
INSERT INTO categoria (nome, slug, descricao, imagem_url, ativa) VALUES
('Capinhas', 'capinhas', 'Capas protetoras e personalizadas para diversas marcas', '/assets/produtos/capinhas/placeholder.png', TRUE),
('Películas', 'peliculas', 'Películas de vidro temperado e hidrogel', '/assets/produtos/peliculas/placeholder.png', TRUE),
('Carregadores', 'carregadores', 'Fontes turbo, cabos USB-C e carregadores por indução', '/assets/produtos/carregadores/placeholder.png', TRUE),
('Celulares', 'celulares', 'Smartphones novos e seminovos com garantia', '/assets/produtos/celulares/placeholder.png', TRUE);

INSERT INTO produto (categoria_id, nome, slug, descricao, marca, preco, preco_promocional, em_promocao, destaque, imagem_url, ativo) VALUES
(1, 'Capa Silicone MagSafe Premium', 'capa-silicone-magsafe-premium', 'Capa com interior aveludado e anel magnético integrado.', 'AMX Case', 79.90, 59.90, TRUE, TRUE, '/assets/produtos/capinhas/placeholder.png', TRUE),
(1, 'Capa Anti-Impacto Transparente', 'capa-anti-impacto-transparente', 'Proteção reforçada nos cantos contra quedas.', 'AMX Case', 49.90, NULL, FALSE, FALSE, '/assets/produtos/capinhas/placeholder.png', TRUE),
(4, 'iPhone 15 128GB Lacrado', 'iphone-15-128gb-lacrado', 'Aparelho original lacrado com 1 ano de garantia.', 'Apple', 4899.00, 4599.00, TRUE, TRUE, '/assets/produtos/celulares/placeholder.png', TRUE);

INSERT INTO variacao_produto (produto_id, sku, modelo_celular, cor, armazenamento, imei, quantidade_estoque, estoque_minimo, ativo) VALUES
(1, 'CAP-MAG-IP15P-PRT', 'iPhone 15 Pro', 'Preto', NULL, NULL, 25, 5, TRUE),
(1, 'CAP-MAG-IP15P-AZL', 'iPhone 15 Pro', 'Azul Marinho', NULL, NULL, 4, 5, TRUE),
(2, 'CAP-IMP-S24-TRP', 'Galaxy S24', 'Transparente', NULL, NULL, 18, 5, TRUE),
(3, 'CEL-IP15-128-PRT', 'iPhone 15', 'Preto', '128GB', '359012345678901', 3, 2, TRUE);
