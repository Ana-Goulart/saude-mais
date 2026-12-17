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

-- ---------- Notícias (grupo_id junta as traduções da mesma notícia) ----------
INSERT INTO noticias (grupo_id, idioma, titulo, resumo, conteudo, unidade_id, publicado_em) VALUES
  -- Grupo 1: campanha de vacinação (5 idiomas)
  (1, 'pt', 'Campanha de vacinação contra a gripe',
   'Todas as UBS vacinam de 15 de dezembro a 31 de janeiro.',
   'De 15 de dezembro a 31 de janeiro, todas as UBS de Cidade Exemplo aplicam a vacina contra a gripe, de segunda a sexta, das 8h às 16h. Leve um documento com foto. Não é preciso agendar. Imigrantes também podem se vacinar, mesmo sem documentos brasileiros.',
   NULL, '2026-12-10 09:00:00'),
  (1, 'en', 'Flu vaccination campaign',
   'All UBS health centers vaccinate from December 15 to January 31.',
   'From December 15 to January 31, all UBS health centers in Cidade Exemplo offer the flu vaccine, Monday to Friday, from 8 a.m. to 4 p.m. Bring an ID with a photo. No appointment needed. Immigrants can also get vaccinated, even without Brazilian documents.',
   NULL, '2026-12-10 09:00:00'),
  (1, 'es', 'Campaña de vacunación contra la gripe',
   'Todas las UBS vacunan del 15 de diciembre al 31 de enero.',
   'Del 15 de diciembre al 31 de enero, todas las UBS de Cidade Exemplo aplican la vacuna contra la gripe, de lunes a viernes, de 8 a 16 h. Lleva un documento con foto. No es necesario pedir cita. Los inmigrantes también pueden vacunarse, aunque no tengan documentos brasileños.',
   NULL, '2026-12-10 09:00:00'),
  (1, 'fr', 'Campagne de vaccination contre la grippe',
   'Toutes les UBS vaccinent du 15 décembre au 31 janvier.',
   'Du 15 décembre au 31 janvier, toutes les UBS de Cidade Exemplo administrent le vaccin contre la grippe, du lundi au vendredi, de 8 h à 16 h. Apportez une pièce d''identité avec photo. Pas besoin de rendez-vous. Les personnes immigrées peuvent aussi se faire vacciner, même sans documents brésiliens.',
   NULL, '2026-12-10 09:00:00'),
  (1, 'ht', 'Kanpay vaksinasyon kont grip',
   'Tout UBS ap bay vaksen soti 15 desanm rive 31 janvye.',
   'Soti 15 desanm rive 31 janvye, tout UBS nan Cidade Exemplo ap bay vaksen kont grip, lendi rive vandredi, de 8è dimaten a 4è aprèmidi. Pote yon dokiman ki gen foto ou. Ou pa bezwen pran randevou. Imigran yo ka pran vaksen tou, menm si yo pa gen dokiman brezilyen.',
   NULL, '2026-12-10 09:00:00'),

  -- Grupo 2: serviço de intérprete no hospital (3 idiomas)
  (2, 'pt', 'Hospital Municipal agora tem intérprete',
   'Atendimento com intérprete de crioulo haitiano, francês, inglês e espanhol.',
   'O Hospital Municipal de Cidade Exemplo passou a contar com um intérprete na recepção, em horário integral. Ele ajuda pacientes que falam crioulo haitiano, francês, inglês e espanhol a se comunicar com a equipe. É só pedir na chegada.',
   8, '2026-12-05 14:00:00'),
  (2, 'ht', 'Lopital Minisipal la gen yon entèprèt kounye a',
   'Sèvis ak entèprèt an kreyòl ayisyen, franse, angle ak panyòl.',
   'Lopital Minisipal Cidade Exemplo gen yon entèprèt nan resepsyon an, tout lajounen. Li ede pasyan ki pale kreyòl ayisyen, franse, angle ak panyòl kominike ak ekip la. Ou jis bezwen mande lè ou rive.',
   8, '2026-12-05 14:00:00'),
  (2, 'fr', 'L''Hôpital municipal a maintenant un interprète',
   'Accueil avec interprète en créole haïtien, français, anglais et espagnol.',
   'L''Hôpital municipal de Cidade Exemplo dispose désormais d''un interprète à l''accueil, toute la journée. Il aide les patients qui parlent créole haïtien, français, anglais et espagnol à communiquer avec l''équipe. Il suffit de le demander à l''arrivée.',
   8, '2026-12-05 14:00:00'),

  -- Grupo 3: prevenção da dengue (2 idiomas)
  (3, 'pt', 'Dengue: elimine a água parada',
   'O período de chuvas aumenta os casos. Confira os cuidados.',
   'Com a chegada das chuvas, os focos do mosquito da dengue aumentam. Tire a água de vasos de plantas, pneus e garrafas, e mantenha caixas d''água tampadas. Em caso de febre alta, dor no corpo ou manchas na pele, procure uma UBS.',
   NULL, '2026-11-28 10:00:00'),
  (3, 'es', 'Dengue: elimina el agua estancada',
   'La temporada de lluvias aumenta los casos. Conoce los cuidados.',
   'Con la llegada de las lluvias, aumentan los criaderos del mosquito del dengue. Vacía el agua de macetas, neumáticos y botellas, y mantén los tanques de agua tapados. Si tienes fiebre alta, dolor en el cuerpo o manchas en la piel, acude a una UBS.',
   NULL, '2026-11-28 10:00:00');
