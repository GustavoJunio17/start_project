-- Reconcile divergent vaga-fields migration branches: add salario range + template link
ALTER TABLE vagas ADD COLUMN IF NOT EXISTS template_testes_id UUID REFERENCES templates_testes(id) ON DELETE SET NULL;
ALTER TABLE vagas ADD COLUMN IF NOT EXISTS salario_minimo NUMERIC(10,2);
ALTER TABLE vagas ADD COLUMN IF NOT EXISTS salario_maximo NUMERIC(10,2);
ALTER TABLE vagas ADD COLUMN IF NOT EXISTS nivel TEXT;
