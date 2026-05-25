-- Adicionar campos de perfil estendido na tabela users
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS data_nascimento DATE,
  ADD COLUMN IF NOT EXISTS cidade VARCHAR(100),
  ADD COLUMN IF NOT EXISTS estado VARCHAR(2),
  ADD COLUMN IF NOT EXISTS linkedin_url VARCHAR(500),
  ADD COLUMN IF NOT EXISTS perfil_completo BOOLEAN NOT NULL DEFAULT false;

-- Formação educacional do candidato
CREATE TABLE IF NOT EXISTS candidato_formacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  instituicao VARCHAR(255) NOT NULL,
  curso VARCHAR(255),
  grau VARCHAR(20) CHECK (grau IN ('tecnico', 'graduacao', 'pos')),
  status_formacao VARCHAR(20) CHECK (status_formacao IN ('cursando', 'concluido', 'trancado')),
  data_inicio DATE,
  data_conclusao DATE,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_candidato_formacoes_user ON candidato_formacoes(user_id);

-- Experiência profissional do candidato
CREATE TABLE IF NOT EXISTS candidato_experiencias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  empresa VARCHAR(255) NOT NULL,
  cargo VARCHAR(255) NOT NULL,
  tipo VARCHAR(20) CHECK (tipo IN ('estagio', 'clt', 'freelancer', 'pj')),
  data_inicio DATE,
  data_fim DATE,
  trabalha_atualmente BOOLEAN DEFAULT false,
  descricao TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_candidato_experiencias_user ON candidato_experiencias(user_id);

-- Preferências de vaga do candidato
CREATE TABLE IF NOT EXISTS candidato_preferencias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  area_desejada VARCHAR(255),
  modalidade VARCHAR(20) CHECK (modalidade IN ('remoto', 'hibrido', 'presencial')),
  pretensao_salarial VARCHAR(100),
  disponibilidade VARCHAR(100),
  tipo_vaga VARCHAR(20) CHECK (tipo_vaga IN ('estagio', 'junior', 'pleno', 'freelancer')),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id)
);
