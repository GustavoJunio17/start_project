-- Migration: Update vaga status workflow
-- Adds 'rascunho' to status_vaga enum for draft workflow

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'status_vaga_new') THEN
    CREATE TYPE status_vaga_new AS ENUM ('rascunho', 'aberta', 'pausada', 'encerrada');
    ALTER TABLE vagas ALTER COLUMN status DROP DEFAULT;
    ALTER TABLE vagas ALTER COLUMN status TYPE status_vaga_new USING status::text::status_vaga_new;
    DROP TYPE IF EXISTS status_vaga;
    ALTER TYPE status_vaga_new RENAME TO status_vaga;
  END IF;
END $$;

ALTER TABLE vagas ALTER COLUMN status SET DEFAULT 'rascunho';

ALTER TABLE vagas DROP COLUMN IF EXISTS publica;
