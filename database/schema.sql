-- AuMigo: modelo baseado em MINI-MUNDO.md. Requer MySQL 8.0.16+.
-- Execute uma vez em um banco vazio. Este arquivo NAO migra a versao anterior.
-- Se ja existem dados no banco aumigo, faca backup antes de qualquer migracao.

CREATE DATABASE IF NOT EXISTS aumigo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE aumigo;

-- Uma pessoa pode ser tutora, adotante ou interessada em um servico.
CREATE TABLE pessoas (
/* UNSIGNED significa “sem sinal”. Ele é usado em colunas numéricas que não podem receber valores negativos.*/
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, 
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  telefone VARCHAR(30) NOT NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE veterinarios (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  crmv VARCHAR(30) NOT NULL UNIQUE,
  especialidade VARCHAR(100)
);

-- Animal resgatado pode nao ter tutor enquanto aguarda adocao.
CREATE TABLE animais (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  tutor_id INT UNSIGNED NULL,
  nome VARCHAR(100) NOT NULL,
  especie ENUM('Cachorro', 'Gato') NOT NULL,
  nascimento_aproximado DATE NULL,
  porte ENUM('Pequeno', 'Medio', 'Grande') NOT NULL,
  observacoes TEXT NULL,
  emoji VARCHAR(20) NOT NULL DEFAULT '🐾',
  cor VARCHAR(30) NOT NULL DEFAULT 'mint',
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_animais_tutor FOREIGN KEY (tutor_id) REFERENCES pessoas(id),
  INDEX idx_animais_tutor (tutor_id)
);

CREATE TABLE consultas (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  animal_id INT UNSIGNED NOT NULL,
  veterinario_id INT UNSIGNED NOT NULL,
  data_hora DATETIME NOT NULL,
  motivo VARCHAR(255) NOT NULL,
  observacoes TEXT NULL,
  orientacoes TEXT NULL,
  situacao ENUM('agendada', 'realizada', 'cancelada') NOT NULL DEFAULT 'agendada',
  CONSTRAINT fk_consultas_animal FOREIGN KEY (animal_id) REFERENCES animais(id),
  CONSTRAINT fk_consultas_veterinario FOREIGN KEY (veterinario_id) REFERENCES veterinarios(id),
  INDEX idx_consultas_animal_data (animal_id, data_hora)
);

CREATE TABLE vacinacoes (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  animal_id INT UNSIGNED NOT NULL,
  veterinario_id INT UNSIGNED NOT NULL,
  nome_vacina VARCHAR(120) NOT NULL,
  dose VARCHAR(50) NOT NULL,
  aplicada_em DATE NOT NULL,
  proxima_dose_em DATE NULL,
  observacoes TEXT NULL,
  CONSTRAINT fk_vacinacoes_animal FOREIGN KEY (animal_id) REFERENCES animais(id),
  CONSTRAINT fk_vacinacoes_veterinario FOREIGN KEY (veterinario_id) REFERENCES veterinarios(id),
  INDEX idx_vacinacoes_animal_data (animal_id, aplicada_em)
);

-- O perfil de adocao separa a situacao da adocao dos dados gerais do animal.
CREATE TABLE perfis_adocao (
  animal_id INT UNSIGNED PRIMARY KEY,
  descricao VARCHAR(500) NOT NULL,
  data_entrada DATE NOT NULL,
  situacao ENUM('disponivel', 'em_avaliacao', 'adotado') NOT NULL DEFAULT 'disponivel',
  CONSTRAINT fk_perfis_adocao_animal FOREIGN KEY (animal_id) REFERENCES animais(id),
  INDEX idx_perfis_adocao_situacao (situacao)
);

CREATE TABLE solicitacoes_adocao (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  animal_id INT UNSIGNED NOT NULL,
  pessoa_id INT UNSIGNED NOT NULL,
  mensagem TEXT NULL,
  situacao ENUM('pendente', 'em_analise', 'aprovada', 'recusada', 'cancelada') NOT NULL DEFAULT 'pendente',
  decisao_em DATETIME NULL,
  observacao_decisao TEXT NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_solicitacoes_adocao_perfil FOREIGN KEY (animal_id) REFERENCES perfis_adocao(animal_id),
  CONSTRAINT fk_solicitacoes_adocao_pessoa FOREIGN KEY (pessoa_id) REFERENCES pessoas(id),
  UNIQUE KEY uq_solicitacao_adocao_identidade (id, animal_id, pessoa_id),
  INDEX idx_solicitacoes_adocao_situacao (situacao, criado_em)
);

-- animal_id como chave primaria impede duas adocoes concluidas do mesmo animal.
CREATE TABLE adocoes (
  animal_id INT UNSIGNED PRIMARY KEY,
  solicitacao_id INT UNSIGNED NOT NULL UNIQUE,
  pessoa_id INT UNSIGNED NOT NULL,
  concluida_em DATETIME NOT NULL,
  CONSTRAINT fk_adocoes_perfil FOREIGN KEY (animal_id) REFERENCES perfis_adocao(animal_id),
  CONSTRAINT fk_adocoes_solicitacao
    FOREIGN KEY (solicitacao_id, animal_id, pessoa_id)
    REFERENCES solicitacoes_adocao(id, animal_id, pessoa_id),
  CONSTRAINT fk_adocoes_pessoa FOREIGN KEY (pessoa_id) REFERENCES pessoas(id)
);

-- Somente perfis aprovados aparecem no site.
CREATE TABLE perfis_cruza (
  animal_id INT UNSIGNED PRIMARY KEY,
  descricao VARCHAR(500) NOT NULL,
  situacao ENUM('pendente', 'aprovado', 'reprovado', 'suspenso') NOT NULL DEFAULT 'pendente',
  veterinario_avaliador_id INT UNSIGNED NULL,
  avaliado_em DATETIME NULL,
  observacao_avaliacao TEXT NULL,
  CONSTRAINT fk_perfis_cruza_animal FOREIGN KEY (animal_id) REFERENCES animais(id),
  CONSTRAINT fk_perfis_cruza_veterinario FOREIGN KEY (veterinario_avaliador_id) REFERENCES veterinarios(id),
  CONSTRAINT chk_cruza_aprovada_por_veterinario
    CHECK (situacao <> 'aprovado' OR (veterinario_avaliador_id IS NOT NULL AND avaliado_em IS NOT NULL)),
  INDEX idx_perfis_cruza_situacao (situacao)
);

CREATE TABLE solicitacoes_cruza (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  perfil_animal_id INT UNSIGNED NOT NULL,
  pessoa_id INT UNSIGNED NOT NULL,
  animal_interessado_id INT UNSIGNED NULL,
  mensagem TEXT NULL,
  situacao ENUM('pendente', 'em_analise', 'aprovada', 'recusada', 'cancelada') NOT NULL DEFAULT 'pendente',
  observacao_decisao TEXT NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_solicitacoes_cruza_perfil FOREIGN KEY (perfil_animal_id) REFERENCES perfis_cruza(animal_id),
  CONSTRAINT fk_solicitacoes_cruza_pessoa FOREIGN KEY (pessoa_id) REFERENCES pessoas(id),
  CONSTRAINT fk_solicitacoes_cruza_animal_interessado FOREIGN KEY (animal_interessado_id) REFERENCES animais(id),
  INDEX idx_solicitacoes_cruza_situacao (situacao, criado_em)
);

-- Pedido enviado pelo site; consulta confirmada fica em consultas.
CREATE TABLE solicitacoes_agendamento (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pessoa_id INT UNSIGNED NOT NULL,
  pet_nome VARCHAR(120) NOT NULL,
  mensagem TEXT NULL,
  situacao ENUM('pendente', 'contatado', 'confirmado', 'cancelado') NOT NULL DEFAULT 'pendente',
  consulta_id INT UNSIGNED NULL UNIQUE,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_solicitacoes_agendamento_pessoa FOREIGN KEY (pessoa_id) REFERENCES pessoas(id),
  CONSTRAINT fk_solicitacoes_agendamento_consulta FOREIGN KEY (consulta_id) REFERENCES consultas(id),
  INDEX idx_solicitacoes_agendamento_situacao (situacao, criado_em)
);

-- Dados ficticios para as paginas e os primeiros SELECTs da turma.
INSERT INTO pessoas (nome, email, telefone) VALUES
  ('Ana Costa', 'ana.exemplo@aumigo.test', '(11) 90000-0001'),
  ('Bruno Lima', 'bruno.exemplo@aumigo.test', '(11) 90000-0002');

INSERT INTO veterinarios (nome, crmv, especialidade) VALUES
  ('Dra. Marina Silva', 'CRMV-SP 00000', 'Clinica de pequenos animais');

INSERT INTO animais (tutor_id, nome, especie, nascimento_aproximado, porte, observacoes, emoji, cor) VALUES
  (NULL, 'Bento', 'Cachorro', CURDATE() - INTERVAL 2 YEAR, 'Medio', NULL, '🐕', 'peach'),
  (NULL, 'Luna', 'Gato', CURDATE() - INTERVAL 8 MONTH, 'Pequeno', NULL, '🐈', 'lavender'),
  (NULL, 'Mel', 'Cachorro', CURDATE() - INTERVAL 1 YEAR, 'Pequeno', NULL, '🐩', 'mint'),
  (NULL, 'Theo', 'Gato', CURDATE() - INTERVAL 3 YEAR, 'Medio', NULL, '🐈‍⬛', 'butter'),
  (1, 'Amora', 'Cachorro', CURDATE() - INTERVAL 3 YEAR, 'Medio', NULL, '🐕‍🦺', 'lavender'),
  (2, 'Nino', 'Gato', CURDATE() - INTERVAL 2 YEAR, 'Pequeno', NULL, '🐈', 'peach');

INSERT INTO perfis_adocao (animal_id, descricao, data_entrada) VALUES
  (1, 'Brincalhao, carinhoso e apaixonado por passeios.', CURDATE() - INTERVAL 3 MONTH),
  (2, 'Curiosa, tranquila e fa de um cantinho ao sol.', CURDATE() - INTERVAL 2 MONTH),
  (3, 'Uma companheira doce que adora colo.', CURDATE() - INTERVAL 1 MONTH),
  (4, 'Sociavel, esperto e pronto para ganhar sua familia.', CURDATE() - INTERVAL 4 MONTH);

INSERT INTO perfis_cruza (animal_id, descricao, situacao, veterinario_avaliador_id, avaliado_em) VALUES
  (5, 'Saudavel, sociavel e acompanhada por veterinario.', 'aprovado', 1, NOW()),
  (6, 'Calmo e com exames veterinarios em dia.', 'aprovado', 1, NOW());
