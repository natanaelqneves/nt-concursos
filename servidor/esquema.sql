-- Banco D1 do NT Concursos. O servidor cria estas tabelas sozinho (ver preparar em worker.js).
CREATE TABLE IF NOT EXISTS contas (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  sal TEXT NOT NULL,
  senha TEXT NOT NULL,
  codigo TEXT NOT NULL,
  aceite TEXT NOT NULL,
  criada TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessoes (
  token TEXT PRIMARY KEY,
  conta TEXT NOT NULL REFERENCES contas(id) ON DELETE CASCADE,
  expira INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessoes_conta ON sessoes(conta);
CREATE TABLE IF NOT EXISTS progresso (
  conta TEXT PRIMARY KEY REFERENCES contas(id) ON DELETE CASCADE,
  versao INTEGER NOT NULL,
  dados TEXT NOT NULL,
  atualizado TEXT NOT NULL
);
-- Contador contra tentativa em massa. A chave é um código derivado, não o IP nem o e-mail.
CREATE TABLE IF NOT EXISTS tentativas (
  chave TEXT PRIMARY KEY,
  total INTEGER NOT NULL,
  expira INTEGER NOT NULL
);
