-- =========================================================
-- Saúde+ — dados de exemplo (100% FICTÍCIOS)
-- Cidade, endereços, telefones e nomes de pessoas são inventados.
-- Nenhum CPF, nome real ou dado de saúde real.
-- Importe DEPOIS de schema.sql.
-- =========================================================

SET NAMES utf8mb4;
-- Horário de Brasília, para CURDATE() bater com o "hoje" do Brasil
SET time_zone = '-03:00';

-- ---------- Idiomas ----------
INSERT INTO idiomas (codigo, nome_nativo) VALUES
  ('pt', 'Português'),
  ('en', 'English'),
  ('es', 'Español'),
  ('fr', 'Français'),
  ('ht', 'Kreyòl ayisyen');

-- ---------- Unidades (5 UBS, 2 UPAs, 1 hospital, 1 CEO, 1 Consultório na Rua) ----------
-- Telefones começam com 0 de propósito: são números que não existem.
INSERT INTO unidades
  (id, nome, tipo, endereco, sem_endereco_fixo, bairro, cep, telefone, dias_funcionamento, hora_abertura, hora_fechamento, funciona_24h, latitude, longitude)
VALUES
  (1, 'UBS Jardim das Flores', 'ubs', 'Rua das Acácias, 120', 0, 'Jardim das Flores', '30000-001', '(31) 0000-0101', 'seg_sex', '07:00', '17:00', 0, NULL, NULL),
  (2, 'UBS Vila Esperança',    'ubs', 'Rua do Sol, 45', 0, 'Vila Esperança',    '30000-002', '(31) 0000-0102', 'seg_sex', '07:00', '17:00', 0, NULL, NULL),
  (3, 'UBS Centro',            'ubs', 'Praça Central, 10', 0, 'Centro',            '30000-003', '(31) 0000-0103', 'seg_sex', '07:00', '19:00', 0, NULL, NULL),
  (4, 'UBS Bela Vista',        'ubs', 'Rua dos Ipês, 300', 0, 'Bela Vista',        '30000-004', '(31) 0000-0104', 'seg_sex', '07:00', '19:00', 0, NULL, NULL),
  (5, 'UBS Recanto Verde',     'ubs', 'Rua das Palmeiras, 88', 0, 'Recanto Verde',     '30000-005', '(31) 0000-0105', 'seg_sab', '07:00', '13:00', 0, NULL, NULL),
  (6, 'UPA Norte',             'upa', 'Avenida das Nações, 1500', 0, 'Parque Norte',      '30000-006', '(31) 0000-0106', 'todos',   NULL,    NULL,    1, NULL, NULL),
  (7, 'UPA Sul',               'upa', 'Avenida Primavera, 900', 0, 'Vale do Sul',       '30000-007', '(31) 0000-0107', 'todos',   NULL,    NULL,    1, NULL, NULL),
  (8, 'Hospital Municipal de Cidade Exemplo', 'hospital', 'Avenida da Saúde, 2000', 0, 'Centro', '30000-008', '(31) 0000-0108', 'todos', NULL, NULL, 1, NULL, NULL),
  -- Consultório na Rua: sem endereço fixo, a equipe vai até as pessoas
  (9, 'Consultório na Rua — Equipe Centro', 'consultorio_rua', 'Atende nas ruas da região central', 1, 'Centro', NULL, '(31) 0000-0109', 'seg_sex', '08:00', '16:00', 0, NULL, NULL),
  -- CEO: atendimento odontológico especializado (encaminhado pela UBS)
  (10, 'CEO — Centro de Especialidades Odontológicas', 'ceo', 'Rua dos Girassóis, 250', 0, 'Vila Nova', '30000-010', '(31) 0000-0110', 'seg_sex', '07:00', '17:00', 0, NULL, NULL);

-- ---------- Especialidades, serviços e exames ----------
INSERT INTO servicos (id, codigo, tipo, nome) VALUES
  ( 1, 'clinica_geral',     'especialidade', 'Clínica geral'),
  ( 2, 'pediatria',         'especialidade', 'Pediatria'),
  ( 3, 'ginecologia',       'especialidade', 'Ginecologia e obstetrícia'),
  ( 4, 'saude_bucal',       'especialidade', 'Saúde bucal (dentista)'),
  ( 5, 'saude_mental',      'especialidade', 'Saúde mental (psicologia)'),
  ( 6, 'cardiologia',       'especialidade', 'Cardiologia'),
  ( 7, 'ortopedia',         'especialidade', 'Ortopedia'),
  ( 8, 'urgencia',          'especialidade', 'Urgência e emergência'),
  ( 9, 'vacinacao',         'servico',       'Vacinação'),
  (10, 'pre_natal',         'servico',       'Pré-natal'),
  (11, 'curativos',         'servico',       'Curativos'),
  (12, 'farmacia',          'servico',       'Farmácia (remédios gratuitos)'),
  (13, 'exame_sangue',      'exame',         'Exame de sangue'),
  (14, 'exame_urina',       'exame',         'Exame de urina'),
  (15, 'teste_rapido',      'exame',         'Testes rápidos (HIV, sífilis, hepatites)'),
  (16, 'preventivo',        'exame',         'Preventivo (Papanicolau)'),
  (17, 'raio_x',            'exame',         'Raio-X'),
  (18, 'eletrocardiograma', 'exame',         'Eletrocardiograma'),
  (19, 'ultrassom',         'exame',         'Ultrassonografia'),
  (20, 'tomografia',        'exame',         'Tomografia'),
  -- Odontologia
  (21, 'urgencia_odontologica', 'especialidade', 'Urgência odontológica'),
  (22, 'endodontia',        'especialidade', 'Endodontia (tratamento de canal)'),
  (23, 'periodontia',       'especialidade', 'Periodontia (gengiva)'),
  (24, 'protese_dentaria',  'especialidade', 'Prótese dentária'),
  (25, 'cirurgia_oral',     'especialidade', 'Cirurgia oral'),
  (26, 'odonto_pcd',        'especialidade', 'Atendimento odontológico a pessoas com deficiência');

-- ---------- O que cada unidade oferece ----------
INSERT INTO unidade_servico (unidade_id, servico_id) VALUES
  -- UBS Jardim das Flores
  (1,1),(1,2),(1,3),(1,4),(1,9),(1,10),(1,11),(1,12),(1,13),(1,14),(1,15),(1,16),
  -- UBS Vila Esperança
  (2,1),(2,2),(2,5),(2,9),(2,10),(2,11),(2,13),(2,15),(2,16),
  -- UBS Centro
  (3,1),(3,2),(3,3),(3,4),(3,5),(3,9),(3,10),(3,11),(3,12),(3,13),(3,14),(3,15),(3,16),(3,18),
  -- UBS Bela Vista
  (4,1),(4,2),(4,3),(4,9),(4,10),(4,11),(4,13),(4,14),(4,15),
  -- UBS Recanto Verde
  (5,1),(5,2),(5,4),(5,9),(5,11),(5,12),(5,15),(5,16),
  -- UPA Norte
  (6,1),(6,2),(6,8),(6,11),(6,13),(6,14),(6,17),(6,18),
  -- UPA Sul
  (7,1),(7,2),(7,8),(7,11),(7,13),(7,14),(7,17),(7,18),
  -- Consultório na Rua
  (9,1),(9,5),(9,9),(9,11),(9,12),(9,15),
  -- CEO
  (10,22),(10,23),(10,24),(10,25),(10,26),
  -- Urgência odontológica na UPA Norte
  (6,21),
  -- Hospital Municipal
  (8,1),(8,2),(8,3),(8,6),(8,7),(8,8),(8,13),(8,14),(8,17),(8,18),(8,19),(8,20);

-- ---------- Profissionais (todos os nomes são INVENTADOS) ----------
-- presente_hoje + atualizado_em: disponibilidade informada pela unidade.
-- As datas são RELATIVAS ao dia da importação (CURDATE() = hoje), para a
-- demonstração sempre ter registros "de hoje" e registros antigos.
-- Ao reimportar este arquivo em outro dia, as datas "andam" junto.
INSERT INTO profissionais (id, unidade_id, nome, funcao, servico_id, turno, presente_hoje, atualizado_em) VALUES
  -- UBS Jardim das Flores
  ( 1, 1, 'Marina Vale',          'medico',             1,    'manha', 1, TIMESTAMP(CURDATE(), '07:05:00')),
  ( 2, 1, 'Rafael Montanha',      'enfermeiro',         NULL, 'tarde', 1, TIMESTAMP(CURDATE(), '07:40:00')),
  ( 3, 1, 'Célia Aurora',         'agente_saude',       NULL, 'manha', 0, TIMESTAMP(CURDATE(), '07:10:00')),
  ( 4, 1, 'Tiago Brisa',          'dentista',           4,    'tarde', 1, TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 5 DAY), '13:00:00')),
  -- UBS Vila Esperança
  ( 5, 2, 'Helena Prado Sol',     'medico',             2,    'manha', 1, TIMESTAMP(CURDATE(), '07:20:00')),
  ( 6, 2, 'Nadège Florival',      'tecnico_enfermagem', NULL, 'manha', 1, TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 3 DAY), '07:00:00')),
  ( 7, 2, 'Bruna Lagoa',          'psicologo',          5,    'tarde', 1, TIMESTAMP(CURDATE(), '07:35:00')),
  -- UBS Centro
  ( 8, 3, 'Otávio Serra',         'medico',             1,    'manha', 1, TIMESTAMP(CURDATE(), '06:50:00')),
  ( 9, 3, 'Lúcia Ventura',        'medico',             3,    'tarde', 1, TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 1 DAY), '13:10:00')),
  (10, 3, 'Samuel Orvalho',       'enfermeiro',         NULL, 'manha', 0, TIMESTAMP(CURDATE(), '07:00:00')),
  (11, 3, 'Rosana Pires do Campo','recepcao',           NULL, 'integral', 1, TIMESTAMP(CURDATE(), '07:30:00')),
  (12, 3, 'Daniela Ribeirinho',   'farmaceutico',       12,   'tarde', 1, TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 7 DAY), '13:05:00')),
  -- UBS Bela Vista
  (13, 4, 'Fábio Arvoredo',       'medico',             2,    'manha', 1, TIMESTAMP(CURDATE(), '07:15:00')),
  (14, 4, 'Marie-Ange Solidor',   'enfermeiro',         NULL, 'tarde', 1, TIMESTAMP(CURDATE(), '07:25:00')),
  (15, 4, 'Pedro Lírio',          'agente_saude',       NULL, 'manha', 1, TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 2 DAY), '07:00:00')),
  -- UBS Recanto Verde
  (16, 5, 'Ana Clara Bosque',     'medico',             1,    'manha', 1, TIMESTAMP(CURDATE(), '07:00:00')),
  (17, 5, 'Igor Cascata',         'dentista',           4,    'manha', 0, TIMESTAMP(CURDATE(), '07:05:00')),
  (18, 5, 'Valéria Horizonte',    'enfermeiro',         NULL, 'manha', 1, TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 4 DAY), '07:10:00')),
  -- UPA Norte
  (19, 6, 'Ricardo Penedo',       'medico',             8,    'noite', 1, TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 1 DAY), '19:00:00')),
  (20, 6, 'Roseline Dorvil',      'enfermeiro',         NULL, 'noite', 1, TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 2 DAY), '19:10:00')),
  (21, 6, 'Mateus Aragem',        'medico',             8,    'manha', 1, TIMESTAMP(CURDATE(), '06:45:00')),
  (22, 6, 'Sofia Campina',        'tecnico_enfermagem', NULL, 'tarde', 1, TIMESTAMP(CURDATE(), '07:45:00')),
  -- UPA Sul
  (23, 7, 'Carla Duna',           'medico',             8,    'tarde', 1, TIMESTAMP(CURDATE(), '07:35:00')),
  (24, 7, 'Lucía Paredes',        'enfermeiro',         NULL, 'noite', 1, TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 1 DAY), '19:05:00')),
  (25, 7, 'Gustavo Relva',        'medico',             8,    'noite', 0, TIMESTAMP(CURDATE(), '06:30:00')),
  -- Hospital Municipal
  (26, 8, 'Beatriz Monteclaro',   'medico',             6,    'manha', 1, TIMESTAMP(CURDATE(), '06:55:00')),
  (27, 8, 'Eduardo Pinheiral',    'medico',             7,    'tarde', 1, TIMESTAMP(CURDATE(), '07:20:00')),
  (28, 8, 'Wilfrid Célestin',     'enfermeiro',         NULL, 'noite', 0, TIMESTAMP(CURDATE(), '06:40:00')),
  (29, 8, 'Patrícia Neblina',     'medico',             3,    'integral', 1, TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 6 DAY), '08:00:00')),
  (30, 8, 'Daniel Fontaine',      'interprete',         NULL, 'integral', 1, TIMESTAMP(CURDATE(), '07:00:00')),
  -- Consultório na Rua
  (31, 9, 'Teresa Andorinha',     'medico',             1,    'manha', 1, TIMESTAMP(CURDATE(), '07:30:00')),
  (32, 9, 'Frantz Bellerive',     'enfermeiro',         NULL, 'manha', 1, TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 1 DAY), '16:10:00')),
  (33, 9, 'Caio Marquesini',      'agente_saude',       NULL, 'tarde', 1, TIMESTAMP(CURDATE(), '07:50:00')),
  -- CEO
  (34,10, 'Sabrina Canela',       'dentista',           22,   'manha', 1, TIMESTAMP(CURDATE(), '07:00:00')),
  (35,10, 'Henrique Lavanda',     'dentista',           23,   'tarde', 1, TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 2 DAY), '13:00:00')),
  (36,10, 'Josette Lamarre',      'dentista',           25,   'manha', 1, TIMESTAMP(CURDATE(), '07:15:00')),
  (37,10, 'Luana Pitanga',        'auxiliar_saude_bucal', NULL, 'integral', 0, TIMESTAMP(CURDATE(), '07:05:00')),
  (38,10, 'Marcos Seriema',       'dentista',           26,   'tarde', 1, TIMESTAMP(CURDATE(), '07:20:00')),
  -- Saúde bucal nas UBS (UBS Jardim das Flores, UBS Centro)
  (39, 3, 'Renata Alvorada',      'dentista',           4,    'tarde', 1, TIMESTAMP(CURDATE(), '07:25:00')),
  (40, 1, 'Gisèle Montrose',      'auxiliar_saude_bucal', NULL, 'tarde', 1, TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 1 DAY), '13:30:00')),
  -- Urgência odontológica na UPA Norte
  (41, 6, 'Diego Caramelo',       'dentista',           21,   'noite', 1, TIMESTAMP(CURDATE(), '06:55:00'));

-- ---------- Idiomas de cada profissional ----------
INSERT INTO profissional_idioma (profissional_id, idioma) VALUES
  ( 1,'pt'),( 1,'es'),
  ( 2,'pt'),( 2,'ht'),( 2,'fr'),
  ( 3,'pt'),( 3,'ht'),
  ( 4,'pt'),
  ( 5,'pt'),( 5,'en'),
  ( 6,'pt'),( 6,'ht'),( 6,'fr'),
  ( 7,'pt'),( 7,'es'),
  ( 8,'pt'),( 8,'en'),( 8,'es'),
  ( 9,'pt'),( 9,'fr'),
  (10,'pt'),(10,'en'),
  (11,'pt'),(11,'es'),(11,'en'),
  (12,'pt'),
  (13,'pt'),
  (14,'pt'),(14,'ht'),(14,'fr'),(14,'en'),
  (15,'pt'),(15,'es'),
  (16,'pt'),
  (17,'pt'),(17,'en'),
  (18,'pt'),(18,'es'),
  (19,'pt'),(19,'es'),
  (20,'pt'),(20,'ht'),(20,'fr'),
  (21,'pt'),(21,'en'),
  (22,'pt'),
  (23,'pt'),(23,'fr'),
  (24,'pt'),(24,'es'),
  (25,'pt'),
  (26,'pt'),(26,'en'),(26,'fr'),
  (27,'pt'),(27,'es'),
  (28,'pt'),(28,'ht'),(28,'fr'),
  (29,'pt'),(29,'en'),
  (30,'pt'),(30,'ht'),(30,'fr'),(30,'en'),(30,'es'),
  (31,'pt'),(31,'es'),
  (32,'pt'),(32,'ht'),(32,'fr'),
  (33,'pt'),(33,'en'),(33,'es'),
  (34,'pt'),(34,'es'),
  (35,'pt'),(35,'en'),
  (36,'pt'),(36,'fr'),(36,'ht'),
  (37,'pt'),(37,'es'),
  (38,'pt'),
  (39,'pt'),(39,'es'),(39,'ht'),
  (40,'pt'),(40,'ht'),(40,'fr'),
  (41,'pt'),(41,'es'),(41,'en');

-- ---------- Movimento agora nas UPAs (relativo ao momento da importação) ----------
-- UPA Norte: baixo há 25 minutos. UPA Sul: alto há 40 minutos.
-- Alto vale 1 hora: uns 20 minutos depois de importar, a UPA Sul passa a mostrar
-- "Sem informação recente sobre o movimento" até alguém atualizar no painel.
UPDATE unidades SET movimento = 'baixo', movimento_em = NOW() - INTERVAL 25 MINUTE WHERE id = 6;
UPDATE unidades SET movimento = 'alto',  movimento_em = NOW() - INTERVAL 40 MINUTE WHERE id = 7;

-- ---------- Usuários do painel: 1 por unidade ----------
-- ATENÇÃO: CREDENCIAIS SÓ DE DEMONSTRAÇÃO. Todos usam a senha  Demo@2026
-- (o que está abaixo é o hash bcrypt dela, gerado com password_hash).
-- Antes de usar com dados reais, troque as senhas (veja o README) ou apague estes usuários.
INSERT INTO usuarios_painel (id, usuario, nome, senha_hash, papel, unidade_id) VALUES
  (1, 'ubs.jardim', 'Equipe UBS Jardim das Flores', '$2y$10$F9xV0J6l2e7DRg.rpxdVyeI4zh2.Dn3tjJ7XCGXFubl1Pf/TOx/jK', 'unidade', 1),
  (2, 'ubs.vila', 'Equipe UBS Vila Esperança', '$2y$10$ii7iprY76NRDwadxcfmY1e5e6lfCvSzJeiLDvxUA9SB1DkB1xQAtG', 'unidade', 2),
  (3, 'ubs.centro', 'Equipe UBS Centro', '$2y$10$Kk5E9v73fXvDHEvmqDtuiu9ikRPC7m6UWvBAvxGMLeTQ1gAYtgYT6', 'unidade', 3),
  (4, 'ubs.belavista', 'Equipe UBS Bela Vista', '$2y$10$cnr8cGUix7SkgRWQYO795./SO/Xk9lI3wQBH0DLdU8Vqy0U20ZuUC', 'unidade', 4),
  (5, 'ubs.recanto', 'Equipe UBS Recanto Verde', '$2y$10$ZrOLSUmmwbXRNCDyktuBteb.Aduu0km9x.F9674dAUcOBhmb7Fw4y', 'unidade', 5),
  (6, 'upa.norte', 'Equipe UPA Norte', '$2y$10$fRgA70mDx8hkrHJ6ODOjcuDwYdxAnkCqTebSafKEd/8T3lFecD1kq', 'unidade', 6),
  (7, 'upa.sul', 'Equipe UPA Sul', '$2y$10$47eliu6QrBhCjLa.5hah6OhnMSPD/xUX0BhLnJNZjqWdkvZQwG7AS', 'unidade', 7),
  (8, 'hospital', 'Equipe Hospital Municipal', '$2y$10$0MZzVR13.bfI/0NHMk8qn.vaGghjMwJFem/1eX85Jaqf4h67xvMBe', 'unidade', 8),
  (9, 'consultorio.rua', 'Equipe Consultório na Rua', '$2y$10$nr4PDHBIHiP9oywK8Os2cOR7/I5rvWXWhjczbGef6S3DbYaLfvjQa', 'unidade', 9),
  (10, 'ceo', 'Equipe CEO', '$2y$10$89paFDtRIyZMGC6E20jR..cmb9SllIs8rwCjTUlJJ5fVnDSka6lDW', 'unidade', 10);

-- Secretaria de comunicação de Cidade Exemplo: só cria e edita NOTÍCIAS (não acessa as unidades).
-- ATENÇÃO: CREDENCIAL SÓ DE DEMONSTRAÇÃO (senha  Demo@2026).
INSERT INTO usuarios_painel (id, usuario, nome, senha_hash, papel, unidade_id, cidade_id) VALUES
  (11, 'comunicacao', 'Secretaria de Comunicação', '$2y$10$tfAeFl1iSexE5UBOXMF5pONfiff2vl/bUK4KiXEADJXSrNTn.OFpi', 'comunicacao', NULL, 'cidade-exemplo');

-- ---------- Notícias (grupo_id junta as traduções da MESMA notícia) ----------
-- 4 notícias fictícias, cada uma nos 5 idiomas. Iguais às de data/noticias.json (reserva).
INSERT INTO noticias (id, grupo_id, cidade_id, idioma, categoria, titulo, resumo, conteudo, publicada, data_publicacao, criado_em, atualizado_em) VALUES
  (1, 1, 'cidade-exemplo', 'pt', 'vacinacao', 'Campanha de vacinação contra a gripe',
   'Todas as UBS vacinam contra a gripe até 31 de janeiro, sem agendamento.',
   'De 7 de dezembro a 31 de janeiro, todas as UBS de Cidade Exemplo aplicam a vacina contra a gripe, de segunda a sexta, das 8h às 16h. Não é preciso agendar.\n\nLeve um documento com foto e, se tiver, o cartão de vacinação e o Cartão SUS. Imigrantes também podem se vacinar, mesmo sem documentos brasileiros.\n\nA vacina é gratuita. Se tiver dúvidas, converse com a equipe da UBS.',
   1, '2026-12-07', NOW(), NOW()),
  (2, 1, 'cidade-exemplo', 'en', 'vacinacao', 'Flu vaccination campaign',
   'All UBS health centers offer the flu vaccine until January 31, no appointment needed.',
   'From December 7 to January 31, all UBS health centers in Cidade Exemplo offer the flu vaccine, Monday to Friday, from 8 a.m. to 4 p.m. No appointment is needed.\n\nBring an ID with a photo and, if you have them, your vaccination card and SUS card. Immigrants can also get vaccinated, even without Brazilian documents.\n\nThe vaccine is free. If you have questions, talk to the UBS team.',
   1, '2026-12-07', NOW(), NOW()),
  (3, 1, 'cidade-exemplo', 'es', 'vacinacao', 'Campaña de vacunación contra la gripe',
   'Todas las UBS vacunan contra la gripe hasta el 31 de enero, sin cita previa.',
   'Del 7 de diciembre al 31 de enero, todas las UBS de Cidade Exemplo aplican la vacuna contra la gripe, de lunes a viernes, de 8 a 16 h. No es necesario pedir cita.\n\nLleva un documento con foto y, si los tienes, el carné de vacunación y la tarjeta del SUS. Los inmigrantes también pueden vacunarse, aunque no tengan documentos brasileños.\n\nLa vacuna es gratuita. Si tienes dudas, habla con el equipo de la UBS.',
   1, '2026-12-07', NOW(), NOW()),
  (4, 1, 'cidade-exemplo', 'fr', 'vacinacao', 'Campagne de vaccination contre la grippe',
   'Toutes les UBS vaccinent contre la grippe jusqu''au 31 janvier, sans rendez-vous.',
   'Du 7 décembre au 31 janvier, toutes les UBS de Cidade Exemplo administrent le vaccin contre la grippe, du lundi au vendredi, de 8 h à 16 h. Pas besoin de rendez-vous.\n\nApportez une pièce d''identité avec photo et, si vous les avez, votre carnet de vaccination et votre carte SUS. Les personnes immigrées peuvent aussi se faire vacciner, même sans documents brésiliens.\n\nLe vaccin est gratuit. Si vous avez des questions, parlez avec l''équipe de l''UBS.',
   1, '2026-12-07', NOW(), NOW()),
  (5, 1, 'cidade-exemplo', 'ht', 'vacinacao', 'Kanpay vaksinasyon kont grip',
   'Tout UBS ap bay vaksen kont grip jiska 31 janvye, san randevou.',
   'Soti 7 desanm rive 31 janvye, tout UBS nan Cidade Exemplo ap bay vaksen kont grip, lendi rive vandredi, de 8è dimaten a 4è aprèmidi. Ou pa bezwen pran randevou.\n\nPote yon dokiman ki gen foto ou epi, si ou genyen yo, kat vaksinasyon ou ak kat SUS ou. Imigran yo ka pran vaksen tou, menm si yo pa gen dokiman brezilyen.\n\nVaksen an gratis. Si ou gen kesyon, pale ak ekip UBS la.',
   1, '2026-12-07', NOW(), NOW()),
  (6, 2, 'cidade-exemplo', 'pt', 'dengue', 'Mutirão contra a dengue no sábado, 19 de dezembro',
   'Agentes de saúde e voluntários visitam os bairros para eliminar a água parada.',
   'No sábado, 19 de dezembro, das 8h às 13h, agentes de saúde e voluntários vão passar pelos bairros de Cidade Exemplo para eliminar locais com água parada, onde nasce o mosquito da dengue.\n\nVocê pode ajudar: tire a água de vasos, pneus e garrafas, mantenha a caixa d''água tampada e limpe as calhas. Os agentes usam crachá de identificação; você pode pedir para ver.\n\nSe tiver febre alta, dor no corpo, dor atrás dos olhos ou manchas na pele, procure uma UBS.',
   1, '2026-12-11', NOW(), NOW()),
  (7, 2, 'cidade-exemplo', 'en', 'dengue', 'Dengue clean-up day on Saturday, December 19',
   'Health agents and volunteers visit the neighborhoods to get rid of standing water.',
   'On Saturday, December 19, from 8 a.m. to 1 p.m., health agents and volunteers will go through the neighborhoods of Cidade Exemplo to get rid of standing water, where the dengue mosquito breeds.\n\nYou can help: empty water from plant pots, tires and bottles, keep your water tank covered and clean your gutters. The agents wear an ID badge; you can ask to see it.\n\nIf you have a high fever, body aches, pain behind the eyes or spots on the skin, go to a UBS health center.',
   1, '2026-12-11', NOW(), NOW()),
  (8, 2, 'cidade-exemplo', 'es', 'dengue', 'Jornada contra el dengue el sábado 19 de diciembre',
   'Agentes de salud y voluntarios visitan los barrios para eliminar el agua estancada.',
   'El sábado 19 de diciembre, de 8 a 13 h, agentes de salud y voluntarios recorrerán los barrios de Cidade Exemplo para eliminar los lugares con agua estancada, donde nace el mosquito del dengue.\n\nPuedes ayudar: vacía el agua de macetas, neumáticos y botellas, mantén el tanque de agua tapado y limpia las canaletas. Los agentes llevan una credencial de identificación; puedes pedir verla.\n\nSi tienes fiebre alta, dolor en el cuerpo, dolor detrás de los ojos o manchas en la piel, acude a una UBS.',
   1, '2026-12-11', NOW(), NOW()),
  (9, 2, 'cidade-exemplo', 'fr', 'dengue', 'Grande action contre la dengue le samedi 19 décembre',
   'Des agents de santé et des bénévoles passent dans les quartiers pour éliminer l''eau stagnante.',
   'Le samedi 19 décembre, de 8 h à 13 h, des agents de santé et des bénévoles passeront dans les quartiers de Cidade Exemplo pour éliminer l''eau stagnante, où naît le moustique de la dengue.\n\nVous pouvez aider : videz l''eau des pots de fleurs, des pneus et des bouteilles, gardez le réservoir d''eau fermé et nettoyez les gouttières. Les agents portent un badge d''identification ; vous pouvez demander à le voir.\n\nEn cas de forte fièvre, de douleurs dans le corps, de douleur derrière les yeux ou de taches sur la peau, allez dans une UBS.',
   1, '2026-12-11', NOW(), NOW()),
  (10, 2, 'cidade-exemplo', 'ht', 'dengue', 'Gwo jounen kont deng samdi 19 desanm',
   'Ajan sante ak volontè ap pase nan katye yo pou retire dlo ki kanpe.',
   'Samdi 19 desanm, de 8è dimaten a 1è apremidi, ajan sante ak volontè ap pase nan katye Cidade Exemplo yo pou retire dlo ki kanpe, kote moustik deng lan fèt.\n\nOu ka ede: vide dlo ki nan po flè, kawotchou ak boutèy, kenbe rezèvwa dlo a kouvri epi netwaye goutyè yo. Ajan yo mete yon badj idantifikasyon; ou ka mande pou wè li.\n\nSi ou gen gwo lafyèv, kò fè mal, doulè dèyè je oswa tach sou po, ale nan yon UBS.',
   1, '2026-12-11', NOW(), NOW()),
  (11, 3, 'cidade-exemplo', 'pt', 'horarios', 'Horário das UBS nas festas de fim de ano',
   'Em 24 e 31 de dezembro, as UBS fecham ao meio-dia. Em 25 de dezembro e 1º de janeiro, ficam fechadas.',
   'Nas vésperas de Natal e de Ano-Novo (24 e 31 de dezembro), as UBS atendem das 7h às 12h. No Natal (25 de dezembro) e no Ano-Novo (1º de janeiro), as UBS ficam fechadas.\n\nAs UPAs Norte e Sul e o Hospital Municipal funcionam 24 horas, todos os dias, inclusive nos feriados.\n\nEm emergência, ligue 192 (SAMU).',
   1, '2026-12-15', NOW(), NOW()),
  (12, 3, 'cidade-exemplo', 'en', 'horarios', 'UBS opening hours during the holidays',
   'On December 24 and 31, UBS health centers close at noon. On December 25 and January 1, they are closed.',
   'On Christmas Eve and New Year''s Eve (December 24 and 31), UBS health centers are open from 7 a.m. to 12 p.m. On Christmas Day (December 25) and New Year''s Day (January 1), UBS health centers are closed.\n\nUPA Norte, UPA Sul and the Municipal Hospital are open 24 hours a day, every day, including holidays.\n\nIn an emergency, call 192 (SAMU).',
   1, '2026-12-15', NOW(), NOW()),
  (13, 3, 'cidade-exemplo', 'es', 'horarios', 'Horario de las UBS en las fiestas de fin de año',
   'El 24 y el 31 de diciembre, las UBS cierran al mediodía. El 25 de diciembre y el 1 de enero, permanecen cerradas.',
   'En las vísperas de Navidad y Año Nuevo (24 y 31 de diciembre), las UBS atienden de 7 a 12 h. En Navidad (25 de diciembre) y Año Nuevo (1 de enero), las UBS permanecen cerradas.\n\nLas UPA Norte y Sur y el Hospital Municipal funcionan las 24 horas, todos los días, incluidos los feriados.\n\nEn una emergencia, llama al 192 (SAMU).',
   1, '2026-12-15', NOW(), NOW()),
  (14, 3, 'cidade-exemplo', 'fr', 'horarios', 'Horaires des UBS pendant les fêtes de fin d''année',
   'Les 24 et 31 décembre, les UBS ferment à midi. Le 25 décembre et le 1er janvier, elles sont fermées.',
   'La veille de Noël et la veille du Nouvel An (24 et 31 décembre), les UBS sont ouvertes de 7 h à 12 h. À Noël (25 décembre) et au Nouvel An (1er janvier), les UBS sont fermées.\n\nLes UPA Norte et Sul et l''Hôpital municipal fonctionnent 24 h sur 24, tous les jours, y compris les jours fériés.\n\nEn cas d''urgence, appelez le 192 (SAMU).',
   1, '2026-12-15', NOW(), NOW()),
  (15, 3, 'cidade-exemplo', 'ht', 'horarios', 'Lè UBS yo ap louvri pandan fèt fen ane yo',
   '24 ak 31 desanm, UBS yo fèmen a midi. 25 desanm ak 1ye janvye, yo fèmen.',
   'Lavèy Nwèl ak lavèy Nouvèl Ane (24 ak 31 desanm), UBS yo louvri de 7è dimaten a midi. Jou Nwèl (25 desanm) ak jou Nouvèl Ane (1ye janvye), UBS yo fèmen.\n\nUPA Norte, UPA Sul ak Lopital Minisipal la louvri 24 sou 24, chak jou, menm jou ferye yo.\n\nNan ka ijans, rele 192 (SAMU).',
   1, '2026-12-15', NOW(), NOW()),
  (16, 4, 'cidade-exemplo', 'pt', 'avisos', 'UPA Norte tem nova sala de atendimento infantil',
   'Crianças agora são atendidas em um espaço próprio, separado dos adultos.',
   'A UPA Norte inaugurou uma sala de atendimento só para crianças, com espera separada dos adultos, brinquedos e trocador.\n\nA sala funciona 24 horas. Ao chegar, avise na recepção que o atendimento é para uma criança. Como em toda UPA, os casos mais graves são atendidos primeiro.\n\nEndereço: Avenida das Nações, 1500 — Parque Norte.',
   1, '2026-12-17', NOW(), NOW()),
  (17, 4, 'cidade-exemplo', 'en', 'avisos', 'UPA Norte opens a new children''s care room',
   'Children are now seen in their own space, separate from adults.',
   'UPA Norte has opened a care room just for children, with a waiting area separate from adults, toys and a changing table.\n\nThe room is open 24 hours a day. When you arrive, tell the reception desk that the visit is for a child. As in every UPA, the most serious cases are seen first.\n\nAddress: Avenida das Nações, 1500 — Parque Norte.',
   1, '2026-12-17', NOW(), NOW()),
  (18, 4, 'cidade-exemplo', 'es', 'avisos', 'La UPA Norte tiene una nueva sala de atención infantil',
   'Ahora los niños son atendidos en un espacio propio, separado de los adultos.',
   'La UPA Norte inauguró una sala de atención solo para niños, con una espera separada de los adultos, juguetes y cambiador.\n\nLa sala funciona las 24 horas. Al llegar, avisa en la recepción que la atención es para un niño o una niña. Como en toda UPA, los casos más graves se atienden primero.\n\nDirección: Avenida das Nações, 1500 — Parque Norte.',
   1, '2026-12-17', NOW(), NOW()),
  (19, 4, 'cidade-exemplo', 'fr', 'avisos', 'L''UPA Norte ouvre une nouvelle salle de soins pour enfants',
   'Les enfants sont désormais accueillis dans un espace à part, séparé des adultes.',
   'L''UPA Norte a ouvert une salle de soins réservée aux enfants, avec une salle d''attente séparée des adultes, des jouets et une table à langer.\n\nLa salle est ouverte 24 h sur 24. À votre arrivée, dites à l''accueil que la consultation est pour un enfant. Comme dans toute UPA, les cas les plus graves passent en premier.\n\nAdresse : Avenida das Nações, 1500 — Parque Norte.',
   1, '2026-12-17', NOW(), NOW()),
  (20, 4, 'cidade-exemplo', 'ht', 'avisos', 'UPA Norte gen yon nouvo sal pou swen timoun',
   'Kounye a, timoun yo resevwa swen nan yon espas pa yo, apa de granmoun yo.',
   'UPA Norte louvri yon sal swen sèlman pou timoun, ak yon kote pou tann ki apa de granmoun yo, jwèt ak yon tab pou chanje kouchèt.\n\nSal la louvri 24 sou 24. Lè ou rive, di resepsyon an se pou yon timoun. Tankou nan tout UPA, ka ki pi grav yo pase an premye.\n\nAdrès: Avenida das Nações, 1500 — Parque Norte.',
   1, '2026-12-17', NOW(), NOW());
