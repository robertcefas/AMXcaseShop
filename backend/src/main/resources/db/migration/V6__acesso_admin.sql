-- =====================================================================
-- V6 — Novo acesso do administrador (somente dados, sem DDL)
-- E-mail: amxcase@email.com | Senha: Amxcase0102 (BCrypt). Trocar em produção.
-- O admin de testes criado na V5 passa a usar este e-mail e esta senha.
-- =====================================================================

UPDATE cliente
SET email = 'amxcase@email.com',
    senha_hash = '$2a$10$l70kzgARTLZXvsCyUYE45eOlEtttGvwv1hsR1bg6MLmh6BZOtr2he',
    perfil = 'ADMIN',
    ativo = TRUE
WHERE email = 'admin@amxcase.com.br'
  AND NOT EXISTS (SELECT 1 FROM (SELECT id FROM cliente WHERE email = 'amxcase@email.com') AS ja_existe);

INSERT INTO cliente (nome, email, senha_hash, cpf, telefone, perfil, ativo)
SELECT 'Administrador AMX', 'amxcase@email.com', '$2a$10$l70kzgARTLZXvsCyUYE45eOlEtttGvwv1hsR1bg6MLmh6BZOtr2he', NULL, NULL, 'ADMIN', TRUE
WHERE NOT EXISTS (SELECT 1 FROM (SELECT id FROM cliente WHERE email = 'amxcase@email.com') AS ja_existe);
