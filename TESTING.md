# Guia de Testes Manuais — Start

> Documento para validação manual dos fluxos principais.  
> URL base: `http://localhost:3000`  
> Rode `npm run dev` antes de começar.

---

## Índice

1. [Autenticação](#1-autenticação)
2. [Admin — Gestão de Plataforma](#2-admin--gestão-de-plataforma)
3. [Empresa — Vagas](#3-empresa--vagas)
4. [Empresa — Candidatos e Candidaturas](#4-empresa--candidatos-e-candidaturas)
5. [Empresa — Colaboradores](#5-empresa--colaboradores)
6. [Empresa — Testes e Templates](#6-empresa--testes-e-templates)
7. [Empresa — Feedbacks](#7-empresa--feedbacks)
8. [Empresa — Relatórios](#8-empresa--relatórios)
9. [Candidato — Onboarding e Perfil](#9-candidato--onboarding-e-perfil)
10. [Candidato — Vagas e Candidaturas](#10-candidato--vagas-e-candidaturas)
11. [Candidato — Testes DISC](#11-candidato--testes-disc)
12. [Candidato — Agendamentos](#12-candidato--agendamentos)
13. [Candidato — Feedbacks](#13-candidato--feedbacks)
14. [Gestor](#14-gestor)
15. [Vagas Público](#15-vagas-público)
16. [Testes via Link Público (Token)](#16-testes-via-link-público-token)

---

## 1. Autenticação

### 1.1 Registro de candidato

- [ ] Acesse `/auth/register`
- [ ] Preencha nome, e-mail, senha e confirme senha
- [ ] Submeta — deve redirecionar para `/candidato/onboarding`
- [ ] Tente registrar com e-mail já existente — deve exibir erro

### 1.2 Login

| Cenário | Resultado esperado |
|---|---|
| Credenciais corretas (candidato) | Redireciona para `/candidato/dashboard` |
| Credenciais corretas (empresa/gestor_rh) | Redireciona para `/empresa/dashboard` |
| Credenciais corretas (gestor) | Redireciona para `/gestor/dashboard` |
| Credenciais corretas (admin) | Redireciona para `/admin/dashboard` |
| Senha errada | Mensagem de erro, sem redirect |
| E-mail inexistente | Mensagem de erro genérica |
| 6+ tentativas em 15 min | Rate limit ativado |

- [ ] Acesse `/auth/login`
- [ ] Teste cada cenário acima

### 1.3 Esqueci minha senha

- [ ] Acesse `/auth/forgot-password`
- [ ] Informe um e-mail cadastrado — deve exibir confirmação
- [ ] Informe e-mail não cadastrado — deve exibir mensagem de erro
- [ ] (Se SMTP configurado) Acesse o link do e-mail → `/auth/reset-password?token=...`
- [ ] Defina nova senha e confirme — deve redirecionar para login

### 1.4 Logout

- [ ] Estando logado, clique em "Sair" no menu lateral
- [ ] Deve limpar o cookie e redirecionar para `/auth/login`
- [ ] Tente acessar uma página protegida diretamente após logout — deve redirecionar

### 1.5 Proteção de rotas (acesso cruzado)

- [ ] Logado como candidato, acesse `/empresa/dashboard` — deve redirecionar
- [ ] Logado como empresa, acesse `/admin/dashboard` — deve redirecionar
- [ ] Sem login, acesse qualquer rota protegida — deve redirecionar para `/auth/login`

---

## 2. Admin — Gestão de Plataforma

> Login necessário: role `admin` ou `super_admin`

### 2.1 Dashboard Admin

- [ ] Acesse `/admin/dashboard`
- [ ] Verifique KPIs: total de empresas, candidatos, vagas ativas

### 2.2 Empresas

- [ ] Acesse `/admin/empresas` — deve listar todas as empresas
- [ ] Clique em "Nova Empresa" → `/admin/empresas/novo`
- [ ] Preencha todos os campos obrigatórios e salve
- [ ] Verifique se a empresa aparece na listagem
- [ ] Acesse a empresa criada → `/admin/empresas/[id]`
- [ ] Clique em "Editar" → `/admin/empresas/[id]/editar`
- [ ] Altere algum campo e salve — deve persistir

### 2.3 Usuários

- [ ] Acesse `/admin/usuarios`
- [ ] Liste e filtre usuários por role
- [ ] Edite um usuário (role, status ativo/inativo)
- [ ] Desative um usuário — ele não deve conseguir logar

### 2.4 Vagas (visão admin)

- [ ] Acesse `/admin/vagas` — deve listar vagas de todas as empresas

### 2.5 Candidatos (visão admin)

- [ ] Acesse `/admin/candidatos` — deve listar todos os candidatos

---

## 3. Empresa — Vagas

> Login: `gestor_rh`

### 3.1 Listar vagas

- [ ] Acesse `/empresa/vagas`
- [ ] Verifique filtros por status: `rascunho`, `aberta`, `pausada`, `encerrada`

### 3.2 Criar vaga

- [ ] Clique em "Nova Vaga" → `/empresa/vagas/nova`
- [ ] Preencha: título, cargo, descrição, requisitos, categoria, modelo de trabalho, regime, salário, data limite
- [ ] Defina perfil DISC (D, I, S, C — sliders 1–10)
- [ ] Selecione template(s) de teste (opcional)
- [ ] Salve como **rascunho** — deve aparecer na listagem com status `rascunho`
- [ ] Publique a vaga — status muda para `aberta`

### 3.3 Editar vaga

- [ ] Acesse `/empresa/vagas/[id]/editar`
- [ ] Altere campos e salve — deve persistir

### 3.4 Alterar status da vaga

| Ação | Status resultante |
|---|---|
| Publicar | `aberta` |
| Pausar | `pausada` |
| Encerrar | `encerrada` |
| Reabrir / Renovar | `aberta` |

- [ ] Teste cada transição de status

### 3.5 Renovar vaga expirada

- [ ] Com uma vaga expirada (data_limite no passado), clique em "Renovar"
- [ ] Defina nova data limite — deve estender e reabrir a vaga

---

## 4. Empresa — Candidatos e Candidaturas

### 4.1 Listar candidaturas

- [ ] Acesse `/empresa/candidatos`
- [ ] Verifique filtros por vaga e por status da candidatura

### 4.2 Pipeline de candidatura

Fluxo de status: `inscrito` → `em_avaliacao` → `entrevista_agendada` → `aprovado` / `reprovado` → `contratado`

- [ ] Mova um candidato de `inscrito` para `em_avaliacao`
- [ ] Mova para `entrevista_agendada`
- [ ] Aprove → status `aprovado`
- [ ] Reprove → status `reprovado`
- [ ] Contrate (aprovar final) → status `contratado`

### 4.3 Observações na candidatura

- [ ] Na ficha do candidato, adicione uma observação interna
- [ ] Verifique que a observação foi salva e exibida

### 4.4 Histórico do candidato

- [ ] Acesse o histórico de candidaturas de um candidato
- [ ] Deve listar todas as candidaturas anteriores

### 4.5 Adicionar candidato manualmente

- [ ] Em `/empresa/candidatos`, use "Adicionar manualmente"
- [ ] Busque por e-mail de um candidato cadastrado
- [ ] Vincule a uma vaga — candidatura deve aparecer na listagem

### 4.6 Convidar candidato para vaga

- [ ] Na listagem de candidatos, use "Convidar para Vaga"
- [ ] Selecione a vaga e confirme

### 4.7 Ver currículo

- [ ] Na ficha do candidato, clique em "Ver Currículo"
- [ ] Deve abrir/baixar o currículo em PDF (se disponível)

---

## 5. Empresa — Colaboradores

### 5.1 Listar colaboradores

- [ ] Acesse `/empresa/colaboradores`
- [ ] Verifique filtros por status: `em_treinamento`, `ativo`, `desligado`

### 5.2 Criar colaborador com conta

- [ ] Use "Criar colaborador com conta"
- [ ] Preencha nome, e-mail, cargo, departamento
- [ ] Confirme criação — usuário deve receber acesso

### 5.3 Gerar teste para colaborador

- [ ] Na ficha do colaborador, clique em "Gerar Teste"
- [ ] Selecione o template
- [ ] Link de teste deve ser gerado e exibido

### 5.4 Visualizar resultados de testes do colaborador

- [ ] Acesse a ficha do colaborador
- [ ] Verifique resultados DISC ou outros testes aplicados

---

## 6. Empresa — Testes e Templates

### 6.1 Listar templates

- [ ] Acesse `/empresa/testes`
- [ ] Deve listar templates criados pela empresa

### 6.2 Criar template

- [ ] Clique em "Novo Template" → `/empresa/testes/novo-template`
- [ ] Defina nome, tipo (DISC / múltipla escolha / dissertativa)
- [ ] Adicione questões
- [ ] Salve — deve aparecer na listagem

### 6.3 Editar template

- [ ] Acesse `/empresa/testes/[id]/editar`
- [ ] Adicione, edite ou remova questões
- [ ] Salve e verifique persistência

### 6.4 Gerar link de teste avulso

- [ ] Em `/empresa/testes`, gere um link público para um template
- [ ] Acesse o link gerado — deve abrir o teste sem necessidade de login
- [ ] Responda o teste — resultado deve aparecer no painel da empresa

### 6.5 Listar links gerados

- [ ] Verifique a listagem de links ativos e seus status (pendente / respondido)

---

## 7. Empresa — Feedbacks

### 7.1 Listar feedbacks

- [ ] Acesse `/empresa/feedbacks`
- [ ] Feedbacks enviados aos candidatos devem estar listados

### 7.2 Enviar feedback a um candidato reprovado

- [ ] Na ficha de um candidato com status `reprovado`, envie feedback
- [ ] Defina nota e comentário
- [ ] Confirme — candidato deve ver o feedback em seu painel

---

## 8. Empresa — Relatórios

- [ ] Acesse `/empresa/relatorios`
- [ ] Verifique relatório de candidatos com paginação
- [ ] Navegue entre páginas e confirme que os dados mudam corretamente
- [ ] (Se habilitado) Teste análise de IA — deve retornar texto de análise

---

## 9. Candidato — Onboarding e Perfil

### 9.1 Onboarding (primeiro acesso)

- [ ] Após registro, acesse `/candidato/onboarding`
- [ ] Preencha dados pessoais, formação, experiência, currículo (PDF)
- [ ] Conclua — deve redirecionar para `/candidato/dashboard`
- [ ] Acesse onboarding novamente — deve permitir edição ou redirecionar

### 9.2 Editar perfil

- [ ] Acesse `/candidato/perfil`
- [ ] Atualize telefone, endereço ou currículo
- [ ] Salve — alterações devem persistir

---

## 10. Candidato — Vagas e Candidaturas

### 10.1 Explorar vagas

- [ ] Acesse `/candidato/vagas`
- [ ] Pesquise por palavra-chave
- [ ] Filtre por categoria ou modelo de trabalho
- [ ] Acesse o detalhe de uma vaga

### 10.2 Candidatar-se

- [ ] Em uma vaga aberta, clique em "Candidatar-se"
- [ ] Confirme — deve aparecer em "Minhas Candidaturas"
- [ ] Tente se candidatar novamente na mesma vaga — deve bloquear

### 10.3 Acompanhar candidaturas

- [ ] Acesse `/candidato/dashboard`
- [ ] Verifique o status de cada candidatura (inscrito → em_avaliacao → ...)
- [ ] Verifique que mudanças de status feitas pela empresa aparecem corretamente

---

## 11. Candidato — Testes DISC

### 11.1 Responder teste via painel

- [ ] Acesse `/candidato/testes`
- [ ] Veja testes pendentes
- [ ] Inicie um teste DISC — questões devem ser exibidas uma a uma
- [ ] Responda todas as questões e submeta
- [ ] Resultado deve ser exibido imediatamente

### 11.2 Treinamento

- [ ] Acesse `/candidato/treinamento`
- [ ] Verifique se currículos/materiais estão disponíveis para download ou visualização

---

## 12. Candidato — Agendamentos

- [ ] Acesse `/candidato/agendamentos`
- [ ] Verifique entrevistas agendadas pela empresa
- [ ] Status esperados: `agendado`, `confirmado`, `realizado`, `cancelado`, `remarcado`
- [ ] Confirme ou cancele um agendamento (se habilitado para o candidato)

---

## 13. Candidato — Feedbacks

- [ ] Acesse `/candidato/feedbacks`
- [ ] Feedbacks de processos encerrados devem estar visíveis
- [ ] Verifique nota e comentário exibidos corretamente

---

## 14. Gestor

> Login: role `gestor`

### 14.1 Dashboard

- [ ] Acesse `/gestor/dashboard` — KPIs de equipe

### 14.2 Candidatos

- [ ] Acesse `/gestor/candidatos`
- [ ] Deve ver candidatos do seu escopo (empresa/departamento)

### 14.3 Colaboradores

- [ ] Acesse `/gestor/colaboradores`
- [ ] Verifique colaboradores ativos, em treinamento, desligados

### 14.4 Onboarding de equipe

- [ ] Acesse `/gestor/onboarding`
- [ ] Verifique colaboradores em processo de onboarding

### 14.5 Feedbacks

- [ ] Acesse `/gestor/feedbacks`
- [ ] Envie ou visualize feedbacks de colaboradores

### 14.6 Testes

- [ ] Acesse `/gestor/testes`
- [ ] Visualize resultados de testes da equipe

### 14.7 Reavaliação

- [ ] Acesse `/gestor/reavaliacao`
- [ ] Solicite reavaliação de um colaborador

### 14.8 Ranking e Relatórios

- [ ] Acesse `/gestor/ranking` — lista colaboradores ordenados por desempenho
- [ ] Acesse `/gestor/relatorios` — relatórios da equipe

---

## 15. Vagas Público

> Sem necessidade de login

### 15.1 Board de vagas

- [ ] Acesse `/vagas`
- [ ] Vagas com status `aberta` devem aparecer
- [ ] Vagas `pausadas`, `encerradas` ou `rascunho` NÃO devem aparecer
- [ ] Pesquise por título ou categoria

### 15.2 Detalhe da vaga

- [ ] Acesse `/vagas/[id]`
- [ ] Deve exibir descrição, requisitos, salário, modelo de trabalho
- [ ] Clique em "Candidatar-se" → deve redirecionar para login se não autenticado

---

## 16. Testes via Link Público (Token)

> Acessado via link enviado por e-mail ou gerado no painel

- [ ] Acesse `/testes/responder/[token]`
- [ ] Com token válido: deve exibir o teste corretamente
- [ ] Com token inválido/expirado: deve exibir mensagem de erro
- [ ] Responda todas as questões e submeta
- [ ] Tente acessar o mesmo token novamente — deve bloquear (já respondido)
- [ ] Resultado deve aparecer no painel da empresa

---

## Notas Gerais

- **Dados de teste**: Crie usuários de cada role antes de iniciar. Use e-mails únicos por role.
- **Reset de estado**: Para testar fluxos do zero, apague candidaturas/testes via banco diretamente.
- **Console**: Mantenha o DevTools aberto para capturar erros de JS ou falhas de rede (aba Network).
- **Banco**: Para verificar persistência, use o Supabase Studio ou `psql` com a `DATABASE_URL` do `.env.local`.
