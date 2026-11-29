-- Dados de exemplo (somente no perfil "dev", banco em memória). Nada disto vai para o Supabase.

-- Usuários de teste: admin@inventech.dev / admin123 e operador@inventech.dev / operador123
INSERT INTO usuario (nome, email, senha_hash, perfil, ativo, criado_em) VALUES
('Administrador (teste)', 'admin@inventech.dev', '$2a$10$Mcq0PSIxBZTvRd5FKE2XJe3ilE1btEdSC4GMxZ8ldyZB1dfirrR7q', 'ADMINISTRADOR', TRUE, CURRENT_TIMESTAMP),
('Operador (teste)', 'operador@inventech.dev', '$2a$10$Dgr8YGTwxwo718NuhR7/uuIZZ8Td3SVUs2qQinnTShqhr/L3AZj.m', 'OPERADOR', TRUE, CURRENT_TIMESTAMP);

INSERT INTO fornecedor (nome, cnpj, contato, telefone, email, cidade, estado, ativo, criado_em) VALUES
('Ferramentas Alfa Ltda', '11222333000181', 'Carla Souza', '(47) 3333-1000', 'vendas@alfa.example', 'Joinville', 'SC', TRUE, CURRENT_TIMESTAMP),
('Metalcorte Distribuidora', NULL, 'Rafael Lima', '(48) 3222-2000', 'contato@metalcorte.example', 'Florianópolis', 'SC', TRUE, CURRENT_TIMESTAMP),
('Usinagem Sul Ferramentas', NULL, NULL, NULL, NULL, 'Curitiba', 'PR', FALSE, CURRENT_TIMESTAMP);

INSERT INTO produto (codigo, nome, descricao, unidade, quantidade, estoque_minimo, fornecedor_id) VALUES
('CNMG-120408', 'Pastilha CNMG 120408', 'Pastilha de metal duro para torneamento', 'UN', 24, 10, 1),
('TNMG-160408', 'Pastilha TNMG 160408', 'Pastilha triangular para torneamento', 'UN', 8, 10, 1),
('WNMG-080408', 'Pastilha WNMG 080408', 'Pastilha de torneamento para aço', 'UN', 3, 10, 2),
('VCMT-160404', 'Pastilha VCMT 160404', 'Pastilha losangular positiva', 'UN', 45, 15, 2),
('SNMG-120408', 'Pastilha SNMG 120408', 'Pastilha quadrada para desbaste', 'UN', 12, 12, NULL),
('CCMT-09T304', 'Pastilha CCMT 09T304', 'Pastilha para acabamento', 'UN', 30, 10, 3),
('DCMT-11T304', 'Pastilha DCMT 11T304', 'Pastilha para perfilamento', 'UN', 0, 5, 1);

INSERT INTO movimentacao (produto_id, tipo, quantidade, data, usuario_id, observacao) VALUES
(1, 'ENTRADA', 30, DATEADD(DAY, -3, CURRENT_TIMESTAMP), 1, 'Compra mensal'),
(1, 'SAIDA', 6, DATEADD(DAY, -2, CURRENT_TIMESTAMP), 2, NULL),
(3, 'SAIDA', 7, DATEADD(DAY, -2, CURRENT_TIMESTAMP), 2, 'Torno CNC 2'),
(4, 'ENTRADA', 20, DATEADD(DAY, -1, CURRENT_TIMESTAMP), 1, NULL),
(2, 'SAIDA', 4, DATEADD(HOUR, -5, CURRENT_TIMESTAMP), 2, NULL);
