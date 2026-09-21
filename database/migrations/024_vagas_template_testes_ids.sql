-- App code (vaga create form, candidatura submit) expects a multi-template array column
-- that no prior migration created, breaking both vaga creation and public candidatura submit.
ALTER TABLE vagas ADD COLUMN IF NOT EXISTS template_testes_ids UUID[];
