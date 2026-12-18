-- =========================================================
-- Saúde+ — estrutura do banco de dados (MySQL 5.7+ / MariaDB 10.3+)
--
-- ATENÇÃO: este arquivo APAGA as tabelas do Saúde+ (se existirem)
-- e cria tudo de novo. Use só na instalação ou para recomeçar do zero.
--
-- Na HostGator: crie o banco pelo cPanel, abra o phpMyAdmin,
-- selecione o banco e importe este arquivo. Depois importe seed.sql.
-- =========================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS noticias;
DROP TABLE IF EXISTS tentativas_login;
DROP TABLE IF EXISTS usuarios_painel;
DROP TABLE IF EXISTS profissional_idioma;
DROP TABLE IF EXISTS profissionais;
DROP TABLE IF EXISTS unidade_servico;
DROP TABLE IF EXISTS servicos;
DROP TABLE IF EXISTS unidades;
DROP TABLE IF EXISTS idiomas;

SET FOREIGN_KEY_CHECKS = 1;

-- ---------------------------------------------------------
-- Idiomas que os profissionais podem falar
-- (códigos iguais aos da interface: pt, en, es, fr, ht)
-- ---------------------------------------------------------
CREATE TABLE idiomas (
  codigo      VARCHAR(5)   NOT NULL,
  nome_nativo VARCHAR(60)  NOT NULL,          -- nome escrito na própria língua
  PRIMARY KEY (codigo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------
-- Unidades de saúde
-- tipo: ubs, upa, hospital,
--       ceo (Centro de Especialidades Odontológicas),
--       consultorio_rua (equipe que atende a população em situação de rua,
--       sem endereço fixo)
-- O horário é guardado em campos separados para que o site
-- possa mostrá-lo traduzido em qualquer idioma.
-- ---------------------------------------------------------
CREATE TABLE unidades (
  id                 INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome               VARCHAR(150) NOT NULL,
  tipo               ENUM('ubs','upa','hospital','ceo','consultorio_rua') NOT NULL,
  endereco           VARCHAR(200) NOT NULL,      -- sem endereço fixo: descreva a região
  sem_endereco_fixo  TINYINT(1)   NOT NULL DEFAULT 0,
  bairro             VARCHAR(100) NOT NULL,
  cidade             VARCHAR(100) NOT NULL DEFAULT 'Cidade Exemplo',
  uf                 CHAR(2)      NOT NULL DEFAULT 'MG',
  cep                VARCHAR(9)   NULL,
  telefone           VARCHAR(20)  NULL,
  dias_funcionamento ENUM('seg_sex','seg_sab','todos') NOT NULL DEFAULT 'seg_sex',
  hora_abertura      TIME         NULL,          -- NULL quando funciona 24h
  hora_fechamento    TIME         NULL,
  funciona_24h       TINYINT(1)   NOT NULL DEFAULT 0,
  -- Movimento agora (só UPAs), informado no painel.
  -- O painel lembra a UPA de atualizar de hora em hora. O site mostra Baixo/Médio por 1h30 e Alto por 1 hora; depois, "sem informação recente".
  movimento          ENUM('baixo','medio','alto') NULL,
  movimento_em       DATETIME     NULL,          -- horário de Brasília
  latitude           DECIMAL(9,6) NULL,
  longitude          DECIMAL(9,6) NULL,
  ativo              TINYINT(1)   NOT NULL DEFAULT 1,
  criado_em          TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_unidades_tipo (tipo),
  KEY idx_unidades_cidade (cidade, uf)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------
-- Especialidades, exames e outros serviços
-- "codigo" é um identificador fixo (ex.: 'pediatria', 'raio_x') que o site
-- usa para mostrar o nome traduzido; "nome" é o nome em português.
-- ---------------------------------------------------------
CREATE TABLE servicos (
  id      INT UNSIGNED NOT NULL AUTO_INCREMENT,
  codigo  VARCHAR(50)  NOT NULL,
  tipo    ENUM('especialidade','exame','servico') NOT NULL,
  nome    VARCHAR(120) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_servicos_codigo (codigo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Quais serviços cada unidade oferece (ligação muitos-para-muitos)
CREATE TABLE unidade_servico (
  unidade_id INT UNSIGNED NOT NULL,
  servico_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (unidade_id, servico_id),
  KEY idx_us_servico (servico_id),
  CONSTRAINT fk_us_unidade FOREIGN KEY (unidade_id) REFERENCES unidades (id) ON DELETE CASCADE,
  CONSTRAINT fk_us_servico FOREIGN KEY (servico_id) REFERENCES servicos (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------
-- Profissionais (nomes SEMPRE fictícios nesta versão; o nome é opcional
-- e NUNCA aparece para o cidadão, só no painel da unidade)
-- funcao: medico, enfermeiro, tecnico_enfermagem, dentista,
--         psicologo, agente_saude, farmaceutico, recepcao, interprete,
--         auxiliar_saude_bucal
-- turno:  manha, tarde, noite, integral (manhã + tarde)
-- ---------------------------------------------------------
CREATE TABLE profissionais (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  unidade_id  INT UNSIGNED NOT NULL,
  nome        VARCHAR(120) NULL,
  funcao      VARCHAR(40)  NOT NULL,
  servico_id  INT UNSIGNED NULL,               -- especialidade (opcional)
  turno       ENUM('manha','tarde','noite','integral') NOT NULL,
  -- Disponibilidade do dia (informada pela unidade no painel).
  -- presente_hoje só vale se atualizado_em for de HOJE; se for de outro dia,
  -- o site mostra "Disponibilidade não confirmada hoje".
  presente_hoje TINYINT(1) NOT NULL DEFAULT 0,
  atualizado_em DATETIME   NULL,               -- horário de Brasília
  ativo       TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  KEY idx_prof_unidade (unidade_id),
  CONSTRAINT fk_prof_unidade FOREIGN KEY (unidade_id) REFERENCES unidades (id) ON DELETE CASCADE,
  CONSTRAINT fk_prof_servico FOREIGN KEY (servico_id) REFERENCES servicos (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Idiomas falados por cada profissional
CREATE TABLE profissional_idioma (
  profissional_id INT UNSIGNED NOT NULL,
  idioma          VARCHAR(5)   NOT NULL,
  PRIMARY KEY (profissional_id, idioma),
  KEY idx_pi_idioma (idioma),
  CONSTRAINT fk_pi_prof   FOREIGN KEY (profissional_id) REFERENCES profissionais (id) ON DELETE CASCADE,
  CONSTRAINT fk_pi_idioma FOREIGN KEY (idioma) REFERENCES idiomas (codigo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------
-- Usuários do painel (equipes das unidades e secretaria de comunicação).
-- O cidadão NÃO tem cadastro; esta tabela é só para as equipes.
-- usuario:    nome de login (ex.: 'upa.norte'), só letras minúsculas, números, ponto, - e _
-- senha_hash: gerado com password_hash() do PHP — nunca a senha pura.
-- papel:
--   'unidade'     equipe de UMA unidade (unidade_id obrigatório). Só altera a SUA unidade.
--                 NÃO acessa notícias.
--   'comunicacao' secretaria de comunicação de UMA cidade (cidade_id obrigatório).
--                 Só cria/edita notícias dessa cidade. NÃO acessa as unidades.
--   'admin'       reservado para o futuro (hoje não entra em nenhuma área).
-- Quem confere o papel é o servidor (api/auth.php), a cada pedido.
-- ---------------------------------------------------------
CREATE TABLE usuarios_painel (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  usuario       VARCHAR(60)  NOT NULL,
  nome          VARCHAR(120) NOT NULL,
  email         VARCHAR(190) NULL,
  senha_hash    VARCHAR(255) NOT NULL,
  papel         ENUM('admin','unidade','comunicacao') NOT NULL DEFAULT 'unidade',
  unidade_id    INT UNSIGNED NULL,             -- papel 'unidade'
  cidade_id     VARCHAR(60)  NULL,             -- papel 'comunicacao' (igual ao id em assets/js/cidades.js)
  ativo         TINYINT(1)   NOT NULL DEFAULT 1,
  ultimo_acesso DATETIME     NULL,
  criado_em     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_usuarios_usuario (usuario),
  UNIQUE KEY uq_usuarios_email (email),
  CONSTRAINT fk_usuario_unidade FOREIGN KEY (unidade_id) REFERENCES unidades (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------
-- Tentativas de login que DERAM ERRADO (proteção contra adivinhação de senha).
-- 5 erros do mesmo usuário + IP em 15 minutos = bloqueio de 15 minutos.
-- 20 erros do mesmo IP (qualquer usuário) em 15 minutos = bloqueio do IP.
-- Linhas com mais de 1 dia são apagadas automaticamente no próximo login.
-- ---------------------------------------------------------
CREATE TABLE tentativas_login (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  usuario    VARCHAR(60)  NOT NULL,
  ip         VARCHAR(45)  NOT NULL,
  criado_em  DATETIME     NOT NULL,
  PRIMARY KEY (id),
  KEY idx_tentativas_usuario_ip (usuario, ip, criado_em),
  KEY idx_tentativas_ip (ip, criado_em)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------
-- Notícias de saúde da cidade (criadas pela secretaria de comunicação no painel)
-- Cada tradução é uma linha. As traduções da MESMA notícia
-- compartilham o mesmo grupo_id — assim o site pode mostrar
-- "Esta notícia em outros idiomas".
-- cidade_id:  igual ao id da cidade em assets/js/cidades.js (ex.: 'cidade-exemplo')
-- categoria:  vacinacao, campanhas, dengue, avisos ou horarios (o site mostra o ícone)
-- publicada:  0 = rascunho (só aparece no painel), 1 = aparece no site
-- data_publicacao: data mostrada na notícia; a lista vem da mais recente para a mais antiga
-- ---------------------------------------------------------
CREATE TABLE noticias (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  grupo_id        INT UNSIGNED NOT NULL,
  cidade_id       VARCHAR(60)  NOT NULL,
  idioma          VARCHAR(5)   NOT NULL,
  categoria       ENUM('vacinacao','campanhas','dengue','avisos','horarios') NOT NULL,
  titulo          VARCHAR(200) NOT NULL,
  resumo          VARCHAR(400) NOT NULL,
  conteudo        TEXT         NOT NULL,
  publicada       TINYINT(1)   NOT NULL DEFAULT 0,
  data_publicacao DATE         NOT NULL,
  autor_id        INT UNSIGNED NULL,             -- quem salvou por último no painel
  criado_em       DATETIME     NOT NULL,
  atualizado_em   DATETIME     NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_noticia_grupo_idioma (grupo_id, idioma),  -- 1 tradução por idioma
  KEY idx_noticias_site (cidade_id, publicada, data_publicacao),
  CONSTRAINT fk_noticia_idioma FOREIGN KEY (idioma)   REFERENCES idiomas (codigo),
  CONSTRAINT fk_noticia_autor  FOREIGN KEY (autor_id) REFERENCES usuarios_painel (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
