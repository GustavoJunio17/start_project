-- Add cpf column to candidaturas (used by manual candidate registration)
ALTER TABLE candidaturas ADD COLUMN IF NOT EXISTS cpf TEXT;
