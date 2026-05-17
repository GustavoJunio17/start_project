-- Adiciona suporte a testes de lógica e técnico

-- Tipo de questão (para lógica/técnico)
DO $$ BEGIN
  CREATE TYPE tipo_questao AS ENUM ('multipla_escolha', 'dissertativa');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Adiciona 'tecnico' ao enum tipo_teste existente
DO $$ BEGIN
  ALTER TYPE tipo_teste ADD VALUE IF NOT EXISTS 'tecnico';
EXCEPTION WHEN others THEN NULL;
END $$;

-- Tabela de questões genéricas (lógica e técnico)
CREATE TABLE IF NOT EXISTS questoes (
  id             UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id     UUID          REFERENCES empresas(id) ON DELETE CASCADE,
  tipo_teste     tipo_teste    NOT NULL DEFAULT 'logica',
  pergunta       TEXT          NOT NULL,
  tipo_questao   tipo_questao  NOT NULL DEFAULT 'multipla_escolha',
  -- Para multipla_escolha: [{ texto: string, correta: boolean }]
  -- Para dissertativa: null
  opcoes         JSONB,
  created_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_questoes_empresa_id ON questoes(empresa_id);
CREATE INDEX IF NOT EXISTS idx_questoes_tipo_teste ON questoes(tipo_teste);

-- Adiciona tipo_teste em templates_testes (default 'disc' para não quebrar existentes)
ALTER TABLE templates_testes
  ADD COLUMN IF NOT EXISTS tipo_teste tipo_teste NOT NULL DEFAULT 'disc';
