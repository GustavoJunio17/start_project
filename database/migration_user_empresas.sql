-- Tabela de vínculo muitos-para-muitos entre usuários e empresas
-- Permite que um usuário seja admin de múltiplas empresas
CREATE TABLE IF NOT EXISTS user_empresas (
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  empresa_id UUID NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
  role       VARCHAR(50) NOT NULL DEFAULT 'admin',
  ativo      BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  PRIMARY KEY (user_id, empresa_id)
);

CREATE INDEX IF NOT EXISTS idx_user_empresas_user_id    ON user_empresas(user_id);
CREATE INDEX IF NOT EXISTS idx_user_empresas_empresa_id ON user_empresas(empresa_id);

-- Migra registros existentes: usuários que já têm empresa_id vinculada
INSERT INTO user_empresas (user_id, empresa_id, role)
SELECT id, empresa_id, role
FROM users
WHERE empresa_id IS NOT NULL
  AND role IN ('admin', 'gestor_rh')
ON CONFLICT DO NOTHING;
