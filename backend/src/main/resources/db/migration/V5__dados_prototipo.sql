-- =====================================================================
-- V5 — Dados do protótipo visual AMX Case (somente INSERTs, sem DDL)
-- 7 categorias da vitrine (+ "Celulares" preservada), 30 produtos com
-- variações de estoque, cupom AMX10, serviços de assistência técnica e
-- um usuário administrador de testes.
-- Seguro mesmo se database/seed/produtos-ficticios.sql já tiver sido
-- executado: categorias são inseridas apenas se o slug ainda não existir.
-- Preços: `preco` = preço cheio ("antes" no protótipo);
--         `preco_promocional` = preço com desconto (cobrado quando em_promocao).
-- =====================================================================

-- ---------- Categorias ----------
INSERT INTO categoria (nome, slug, descricao, imagem_url, ativa)
SELECT 'Capinhas', 'capinhas', 'Proteção com estilo', '/assets/produtos/capinhas/i15_rosa.webp', TRUE
WHERE NOT EXISTS (SELECT 1 FROM categoria WHERE slug = 'capinhas');

INSERT INTO categoria (nome, slug, descricao, imagem_url, ativa)
SELECT 'Películas', 'peliculas', 'Mais durabilidade', NULL, TRUE
WHERE NOT EXISTS (SELECT 1 FROM categoria WHERE slug = 'peliculas');

INSERT INTO categoria (nome, slug, descricao, imagem_url, ativa)
SELECT 'Carregadores', 'carregadores', 'Energia sempre', '/assets/produtos/carregadores/charger.webp', TRUE
WHERE NOT EXISTS (SELECT 1 FROM categoria WHERE slug = 'carregadores');

INSERT INTO categoria (nome, slug, descricao, imagem_url, ativa)
SELECT 'Acessórios', 'acessorios', 'Tudo o que precisa', '/assets/produtos/acessorios/bank.webp', TRUE
WHERE NOT EXISTS (SELECT 1 FROM categoria WHERE slug = 'acessorios');

INSERT INTO categoria (nome, slug, descricao, imagem_url, ativa)
SELECT 'Fones de Ouvido', 'fones', 'Som sem fio', '/assets/produtos/fones/airpods.webp', TRUE
WHERE NOT EXISTS (SELECT 1 FROM categoria WHERE slug = 'fones');

INSERT INTO categoria (nome, slug, descricao, imagem_url, ativa)
SELECT 'Suportes', 'suportes', 'Praticidade na mesa', NULL, TRUE
WHERE NOT EXISTS (SELECT 1 FROM categoria WHERE slug = 'suportes');

INSERT INTO categoria (nome, slug, descricao, imagem_url, ativa)
SELECT 'Cabos', 'cabos', 'Conexão rápida', '/assets/produtos/cabos/cable.webp', TRUE
WHERE NOT EXISTS (SELECT 1 FROM categoria WHERE slug = 'cabos');

INSERT INTO categoria (nome, slug, descricao, imagem_url, ativa)
SELECT 'Celulares', 'celulares', 'Smartphones novos e seminovos com garantia', NULL, TRUE
WHERE NOT EXISTS (SELECT 1 FROM categoria WHERE slug = 'celulares');

-- ---------- Produtos ----------
INSERT INTO produto (categoria_id, nome, slug, descricao, marca, preco, preco_promocional, em_promocao, destaque, imagem_url, ativo) VALUES
((SELECT id FROM categoria WHERE slug = 'capinhas'), 'Capinha Silicone Preta — iPhone 15', 'capinha-silicone-preta-iphone-15', 'Capinha de silicone com toque aveludado e proteção nas bordas.', 'AMX Case', 69.90, 49.90, TRUE, TRUE, '/assets/produtos/capinhas/i15_orig.webp', TRUE),
((SELECT id FROM categoria WHERE slug = 'capinhas'), 'Capinha Silicone Azul-Ultramar — iPhone 16', 'capinha-silicone-azul-ultramar-iphone-16', 'Capinha de silicone com toque aveludado e proteção nas bordas.', 'AMX Case', 74.90, 54.90, TRUE, TRUE, '/assets/produtos/capinhas/i16_orig.webp', TRUE),
((SELECT id FROM categoria WHERE slug = 'capinhas'), 'Capinha Silicone Rosa — iPhone 15', 'capinha-silicone-rosa-iphone-15', 'Capinha de silicone com toque aveludado e proteção nas bordas.', 'AMX Case', 49.90, NULL, FALSE, TRUE, '/assets/produtos/capinhas/i15_rosa.webp', TRUE),
((SELECT id FROM categoria WHERE slug = 'capinhas'), 'Capinha Silicone Verde Menta — iPhone 17 Pro', 'capinha-silicone-verde-menta-iphone-17-pro', 'Capinha de silicone com toque aveludado e proteção nas bordas.', 'AMX Case', 59.90, NULL, FALSE, TRUE, '/assets/produtos/capinhas/i17p_menta.webp', TRUE),
((SELECT id FROM categoria WHERE slug = 'capinhas'), 'Capinha Silicone Vermelha — iPhone 14 Pro Max', 'capinha-silicone-vermelha-iphone-14-pro-max', 'Capinha de silicone com toque aveludado e proteção nas bordas.', 'AMX Case', 69.90, 49.90, TRUE, TRUE, '/assets/produtos/capinhas/i14pm_vermelha.webp', TRUE),
((SELECT id FROM categoria WHERE slug = 'capinhas'), 'Capinha Silicone Preta — iPhone 14', 'capinha-silicone-preta-iphone-14', 'Capinha de silicone com toque aveludado e proteção nas bordas.', 'AMX Case', 44.90, NULL, FALSE, FALSE, '/assets/produtos/capinhas/i14_orig.webp', TRUE),
((SELECT id FROM categoria WHERE slug = 'capinhas'), 'Capinha Silicone Lilás — iPhone 14', 'capinha-silicone-lilas-iphone-14', 'Capinha de silicone com toque aveludado e proteção nas bordas.', 'AMX Case', 59.90, 44.90, TRUE, FALSE, '/assets/produtos/capinhas/i14_lilas.webp', TRUE),
((SELECT id FROM categoria WHERE slug = 'capinhas'), 'Capinha Silicone Verde Menta — iPhone 14', 'capinha-silicone-verde-menta-iphone-14', 'Capinha de silicone com toque aveludado e proteção nas bordas.', 'AMX Case', 44.90, NULL, FALSE, FALSE, '/assets/produtos/capinhas/i14_menta.webp', TRUE),
((SELECT id FROM categoria WHERE slug = 'capinhas'), 'Capinha Silicone Preta — iPhone 14 Pro Max', 'capinha-silicone-preta-iphone-14-pro-max', 'Capinha de silicone com toque aveludado e proteção nas bordas.', 'AMX Case', 49.90, NULL, FALSE, FALSE, '/assets/produtos/capinhas/i14pm_orig.webp', TRUE),
((SELECT id FROM categoria WHERE slug = 'capinhas'), 'Capinha Silicone Amarela — iPhone 14 Pro Max', 'capinha-silicone-amarela-iphone-14-pro-max', 'Capinha de silicone com toque aveludado e proteção nas bordas.', 'AMX Case', 69.90, 49.90, TRUE, FALSE, '/assets/produtos/capinhas/i14pm_amarela.webp', TRUE),
((SELECT id FROM categoria WHERE slug = 'capinhas'), 'Capinha Silicone Azul-Céu — iPhone 15', 'capinha-silicone-azul-ceu-iphone-15', 'Capinha de silicone com toque aveludado e proteção nas bordas.', 'AMX Case', 49.90, NULL, FALSE, FALSE, '/assets/produtos/capinhas/i15_ceu.webp', TRUE),
((SELECT id FROM categoria WHERE slug = 'capinhas'), 'Capinha Silicone Azul-Marinho — iPhone 15 Pro Max', 'capinha-silicone-azul-marinho-iphone-15-pro-max', 'Capinha de silicone com toque aveludado e proteção nas bordas.', 'AMX Case', 54.90, NULL, FALSE, FALSE, '/assets/produtos/capinhas/i15pm_orig.webp', TRUE),
((SELECT id FROM categoria WHERE slug = 'capinhas'), 'Capinha Silicone Laranja — iPhone 15 Pro Max', 'capinha-silicone-laranja-iphone-15-pro-max', 'Capinha de silicone com toque aveludado e proteção nas bordas.', 'AMX Case', 74.90, 54.90, TRUE, FALSE, '/assets/produtos/capinhas/i15pm_laranja.webp', TRUE),
((SELECT id FROM categoria WHERE slug = 'capinhas'), 'Capinha Silicone Branca — iPhone 15 Pro Max', 'capinha-silicone-branca-iphone-15-pro-max', 'Capinha de silicone com toque aveludado e proteção nas bordas.', 'AMX Case', 54.90, NULL, FALSE, FALSE, '/assets/produtos/capinhas/i15pm_branca.webp', TRUE),
((SELECT id FROM categoria WHERE slug = 'capinhas'), 'Capinha Silicone Pink — iPhone 16', 'capinha-silicone-pink-iphone-16', 'Capinha de silicone com toque aveludado e proteção nas bordas.', 'AMX Case', 74.90, 54.90, TRUE, FALSE, '/assets/produtos/capinhas/i16_pink.webp', TRUE),
((SELECT id FROM categoria WHERE slug = 'capinhas'), 'Capinha Silicone Verde — iPhone 16', 'capinha-silicone-verde-iphone-16', 'Capinha de silicone com toque aveludado e proteção nas bordas.', 'AMX Case', 54.90, NULL, FALSE, FALSE, '/assets/produtos/capinhas/i16_verde.webp', TRUE),
((SELECT id FROM categoria WHERE slug = 'capinhas'), 'Capinha Silicone Azul-Marinho — iPhone 17 Pro', 'capinha-silicone-azul-marinho-iphone-17-pro', 'Capinha de silicone com toque aveludado e proteção nas bordas.', 'AMX Case', 59.90, NULL, FALSE, FALSE, '/assets/produtos/capinhas/i17p_orig.webp', TRUE),
((SELECT id FROM categoria WHERE slug = 'capinhas'), 'Capinha Silicone Vermelha — iPhone 17 Pro', 'capinha-silicone-vermelha-iphone-17-pro', 'Capinha de silicone com toque aveludado e proteção nas bordas.', 'AMX Case', 79.90, 59.90, TRUE, FALSE, '/assets/produtos/capinhas/i17p_vermelha.webp', TRUE),
((SELECT id FROM categoria WHERE slug = 'peliculas'), 'Película de Vidro 3D — iPhone 15', 'pelicula-vidro-3d-iphone-15', 'Vidro temperado 3D com cobertura total da tela.', 'AMX Case', 49.90, 29.90, TRUE, FALSE, NULL, TRUE),
((SELECT id FROM categoria WHERE slug = 'peliculas'), 'Película de Vidro 3D — iPhone 16', 'pelicula-vidro-3d-iphone-16', 'Vidro temperado 3D com cobertura total da tela.', 'AMX Case', 29.90, NULL, FALSE, FALSE, NULL, TRUE),
((SELECT id FROM categoria WHERE slug = 'peliculas'), 'Película Privacidade — iPhone 14', 'pelicula-privacidade-iphone-14', 'Película antiespião: a tela só é visível de frente.', 'AMX Case', 54.90, 34.90, TRUE, FALSE, NULL, TRUE),
((SELECT id FROM categoria WHERE slug = 'carregadores'), 'Carregador Turbo Tipo-C 20W', 'carregador-turbo-tipo-c-20w', 'Fonte USB-C Power Delivery de 20W para carga rápida.', 'AMX Case', 109.90, 79.90, TRUE, FALSE, '/assets/produtos/carregadores/charger.webp', TRUE),
((SELECT id FROM categoria WHERE slug = 'carregadores'), 'Carregador Rápido Tipo-C 30W', 'carregador-rapido-tipo-c-30w', 'Fonte USB-C de 30W compatível com iPhone e Android.', 'AMX Case', 99.90, NULL, FALSE, FALSE, NULL, TRUE),
((SELECT id FROM categoria WHERE slug = 'acessorios'), 'Power Bank 10.000 mAh Slim', 'power-bank-10000-mah-slim', 'Bateria portátil slim com saída USB-C e indicador de carga.', 'AMX Case', 169.90, 129.90, TRUE, FALSE, '/assets/produtos/acessorios/bank.webp', TRUE),
((SELECT id FROM categoria WHERE slug = 'fones'), 'Fone Bluetooth AMX Air', 'fone-bluetooth-amx-air', 'Fone sem fio com estojo de carga e até 20h de bateria.', 'AMX Case', 179.90, 119.90, TRUE, FALSE, '/assets/produtos/fones/airpods.webp', TRUE),
((SELECT id FROM categoria WHERE slug = 'fones'), 'Fone Bluetooth AMX Air Pro', 'fone-bluetooth-amx-air-pro', 'Fone sem fio com cancelamento de ruído ativo.', 'AMX Case', 189.90, NULL, FALSE, FALSE, NULL, TRUE),
((SELECT id FROM categoria WHERE slug = 'suportes'), 'Suporte de Mesa Articulado', 'suporte-de-mesa-articulado', 'Suporte de alumínio com ajuste de altura e ângulo.', 'AMX Case', 59.90, 39.90, TRUE, FALSE, NULL, TRUE),
((SELECT id FROM categoria WHERE slug = 'suportes'), 'Suporte Veicular Magnético', 'suporte-veicular-magnetico', 'Suporte magnético para saída de ar do carro.', 'AMX Case', 49.90, NULL, FALSE, FALSE, NULL, TRUE),
((SELECT id FROM categoria WHERE slug = 'cabos'), 'Cabo USB-C para Lightning 1m', 'cabo-usb-c-lightning-1m', 'Cabo de 1 metro com suporte a carga rápida.', 'AMX Case', 49.90, 34.90, TRUE, FALSE, '/assets/produtos/cabos/cable.webp', TRUE),
((SELECT id FROM categoria WHERE slug = 'cabos'), 'Cabo USB-C Turbo 2m Nylon', 'cabo-usb-c-turbo-2m-nylon', 'Cabo USB-C de 2 metros revestido em nylon trançado.', 'AMX Case', 44.90, NULL, FALSE, FALSE, NULL, TRUE);

-- ---------- Variações de estoque ----------
-- Alguns itens ficam abaixo do estoque mínimo para alimentar os alertas do painel.
INSERT INTO variacao_produto (produto_id, sku, modelo_celular, cor, armazenamento, imei, quantidade_estoque, estoque_minimo, ativo) VALUES
((SELECT id FROM produto WHERE slug = 'capinha-silicone-preta-iphone-15'), 'CAP-SIL-IP15-PRT', 'iPhone 15', 'Preta', NULL, NULL, 32, 5, TRUE),
((SELECT id FROM produto WHERE slug = 'capinha-silicone-azul-ultramar-iphone-16'), 'CAP-SIL-IP16-AZU', 'iPhone 16', 'Azul-Ultramar', NULL, NULL, 18, 5, TRUE),
((SELECT id FROM produto WHERE slug = 'capinha-silicone-rosa-iphone-15'), 'CAP-SIL-IP15-RSA', 'iPhone 15', 'Rosa', NULL, NULL, 24, 5, TRUE),
((SELECT id FROM produto WHERE slug = 'capinha-silicone-verde-menta-iphone-17-pro'), 'CAP-SIL-IP17P-MNT', 'iPhone 17 Pro', 'Verde Menta', NULL, NULL, 3, 5, TRUE),
((SELECT id FROM produto WHERE slug = 'capinha-silicone-vermelha-iphone-14-pro-max'), 'CAP-SIL-IP14PM-VRM', 'iPhone 14 Pro Max', 'Vermelha', NULL, NULL, 15, 5, TRUE),
((SELECT id FROM produto WHERE slug = 'capinha-silicone-preta-iphone-14'), 'CAP-SIL-IP14-PRT', 'iPhone 14', 'Preta', NULL, NULL, 27, 5, TRUE),
((SELECT id FROM produto WHERE slug = 'capinha-silicone-lilas-iphone-14'), 'CAP-SIL-IP14-LIL', 'iPhone 14', 'Lilás', NULL, NULL, 12, 5, TRUE),
((SELECT id FROM produto WHERE slug = 'capinha-silicone-verde-menta-iphone-14'), 'CAP-SIL-IP14-MNT', 'iPhone 14', 'Verde Menta', NULL, NULL, 9, 5, TRUE),
((SELECT id FROM produto WHERE slug = 'capinha-silicone-preta-iphone-14-pro-max'), 'CAP-SIL-IP14PM-PRT', 'iPhone 14 Pro Max', 'Preta', NULL, NULL, 21, 5, TRUE),
((SELECT id FROM produto WHERE slug = 'capinha-silicone-amarela-iphone-14-pro-max'), 'CAP-SIL-IP14PM-AMR', 'iPhone 14 Pro Max', 'Amarela', NULL, NULL, 2, 5, TRUE),
((SELECT id FROM produto WHERE slug = 'capinha-silicone-azul-ceu-iphone-15'), 'CAP-SIL-IP15-CEU', 'iPhone 15', 'Azul-Céu', NULL, NULL, 14, 5, TRUE),
((SELECT id FROM produto WHERE slug = 'capinha-silicone-azul-marinho-iphone-15-pro-max'), 'CAP-SIL-IP15PM-MAR', 'iPhone 15 Pro Max', 'Azul-Marinho', NULL, NULL, 19, 5, TRUE),
((SELECT id FROM produto WHERE slug = 'capinha-silicone-laranja-iphone-15-pro-max'), 'CAP-SIL-IP15PM-LRJ', 'iPhone 15 Pro Max', 'Laranja', NULL, NULL, 11, 5, TRUE),
((SELECT id FROM produto WHERE slug = 'capinha-silicone-branca-iphone-15-pro-max'), 'CAP-SIL-IP15PM-BRC', 'iPhone 15 Pro Max', 'Branca', NULL, NULL, 4, 5, TRUE),
((SELECT id FROM produto WHERE slug = 'capinha-silicone-pink-iphone-16'), 'CAP-SIL-IP16-PNK', 'iPhone 16', 'Pink', NULL, NULL, 16, 5, TRUE),
((SELECT id FROM produto WHERE slug = 'capinha-silicone-verde-iphone-16'), 'CAP-SIL-IP16-VRD', 'iPhone 16', 'Verde', NULL, NULL, 13, 5, TRUE),
((SELECT id FROM produto WHERE slug = 'capinha-silicone-azul-marinho-iphone-17-pro'), 'CAP-SIL-IP17P-MAR', 'iPhone 17 Pro', 'Azul-Marinho', NULL, NULL, 22, 5, TRUE),
((SELECT id FROM produto WHERE slug = 'capinha-silicone-vermelha-iphone-17-pro'), 'CAP-SIL-IP17P-VRM', 'iPhone 17 Pro', 'Vermelha', NULL, NULL, 10, 5, TRUE),
((SELECT id FROM produto WHERE slug = 'pelicula-vidro-3d-iphone-15'), 'PEL-3D-IP15', 'iPhone 15', 'Transparente', NULL, NULL, 40, 10, TRUE),
((SELECT id FROM produto WHERE slug = 'pelicula-vidro-3d-iphone-16'), 'PEL-3D-IP16', 'iPhone 16', 'Transparente', NULL, NULL, 35, 10, TRUE),
((SELECT id FROM produto WHERE slug = 'pelicula-privacidade-iphone-14'), 'PEL-PRV-IP14', 'iPhone 14', 'Escura', NULL, NULL, 6, 10, TRUE),
((SELECT id FROM produto WHERE slug = 'carregador-turbo-tipo-c-20w'), 'CAR-TC-20W-BRC', 'Universal', 'Branco', NULL, NULL, 20, 5, TRUE),
((SELECT id FROM produto WHERE slug = 'carregador-rapido-tipo-c-30w'), 'CAR-TC-30W-BRC', 'Universal', 'Branco', NULL, NULL, 8, 5, TRUE),
((SELECT id FROM produto WHERE slug = 'power-bank-10000-mah-slim'), 'ACS-PB-10K-PRT', 'Universal', 'Preto', NULL, NULL, 7, 3, TRUE),
((SELECT id FROM produto WHERE slug = 'fone-bluetooth-amx-air'), 'FON-AIR-BRC', 'Universal', 'Branco', NULL, NULL, 12, 3, TRUE),
((SELECT id FROM produto WHERE slug = 'fone-bluetooth-amx-air-pro'), 'FON-AIRPRO-BRC', 'Universal', 'Branco', NULL, NULL, 1, 3, TRUE),
((SELECT id FROM produto WHERE slug = 'suporte-de-mesa-articulado'), 'SUP-MESA-PRT', 'Universal', 'Preto', NULL, NULL, 9, 3, TRUE),
((SELECT id FROM produto WHERE slug = 'suporte-veicular-magnetico'), 'SUP-VEIC-PRT', 'Universal', 'Preto', NULL, NULL, 14, 3, TRUE),
((SELECT id FROM produto WHERE slug = 'cabo-usb-c-lightning-1m'), 'CAB-CL-1M-BRC', 'iPhone (Lightning)', 'Branco', NULL, NULL, 30, 8, TRUE),
((SELECT id FROM produto WHERE slug = 'cabo-usb-c-turbo-2m-nylon'), 'CAB-CC-2M-PRT', 'USB-C', 'Preto', NULL, NULL, 17, 8, TRUE),
((SELECT id FROM produto WHERE slug = 'cabo-usb-c-turbo-2m-nylon'), 'CAB-CC-2M-BRC', 'USB-C', 'Branco', NULL, NULL, 5, 8, TRUE);

-- ---------- Cupom de desconto ----------
INSERT INTO cupom (codigo, percentual_desconto, valor_minimo_pedido, valido_ate, ativo)
SELECT 'AMX10', 10.00, 0.00, NULL, TRUE
WHERE NOT EXISTS (SELECT 1 FROM cupom WHERE codigo = 'AMX10');

-- ---------- Serviços de assistência técnica ----------
INSERT INTO servico_tecnico (nome, descricao, preco_estimado, prazo_estimado, ativo) VALUES
('Troca de Tela', 'todas as marcas', 189.00, 'Mesmo dia', TRUE),
('Troca de Bateria', NULL, 129.00, 'Até 2 horas', TRUE),
('Conserto de Conectores', 'carga e fone', 99.00, 'Até 1 dia útil', TRUE),
('Limpeza Interna', NULL, 59.00, 'Até 2 horas', TRUE),
('Outros Serviços', 'diagnóstico grátis', NULL, 'Sob consulta', TRUE);

-- ---------- Administrador de testes ----------
-- E-mail: admin@amxcase.com.br | Senha: AmxAdmin@2026 (BCrypt). Trocar em produção.
INSERT INTO cliente (nome, email, senha_hash, cpf, telefone, perfil, ativo)
SELECT 'Administrador AMX', 'admin@amxcase.com.br', '$2a$10$0nwY1peuT9TMFkblPr0pZ.mUcL85cse7Z7BNqH43hUKpQ1Pzo3wX2', NULL, NULL, 'ADMIN', TRUE
WHERE NOT EXISTS (SELECT 1 FROM cliente WHERE email = 'admin@amxcase.com.br');
