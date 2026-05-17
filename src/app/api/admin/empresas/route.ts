import { NextRequest } from 'next/server'
import { getServerUser } from '@/lib/auth/session'
import { successResponse, errorResponse, withErrorHandler } from '@/lib/auth/api-helpers'
import pool from '@/lib/db/pool'
import bcrypt from 'bcryptjs'
import {
  validarCNPJ,
  validarEmail,
  validarSenha,
  validarNomeEmpresa,
  validarAreaAtuacao,
  gerarSlugEmpresa,
  mensagensErro,
} from '@/lib/validations/empresa'
import { createDefaultDiscTest } from '@/lib/disc/create-default-test'

/**
 * POST /api/admin/empresas
 * Criar nova empresa - apenas super_admin e super_gestor
 * 
 * Body:
 * {
 *   "nome": "Tech Solutions",
 *   "cnpj": "12.345.678/0001-90",
 *   "area_atuacao": "Digital",
 *   "plano": "profissional",
 *   "email_admin": "admin@techsolutions.com",
 *   "senha_admin": "SenhaForte123!",
 *   "email_contato": "contato@techsolutions.com",
 *   "telefone": "1133334444"
 * }
 */
async function handlePOST(req: NextRequest) {
  const user = await getServerUser()

  if (!user) {
    return errorResponse('Voce precisa estar autenticado', 401)
  }

  if (user.role !== 'super_admin' && user.role !== 'super_gestor') {
    return errorResponse('Apenas super_admin e super_gestor podem criar empresas', 403)
  }

  const body = await req.json()
  const {
    nome,
    cnpj,
    area_atuacao,
    plano = 'starter',
    email_admin,
    senha_admin,
    email_contato,
    telefone,
  } = body

  // ==========================================
  // VALIDAÇÕES
  // ==========================================

  if (!nome || !validarNomeEmpresa(nome)) {
    return errorResponse(mensagensErro.nome_invalido, 400)
  }

  if (!cnpj || !validarCNPJ(cnpj)) {
    return errorResponse(mensagensErro.cnpj_invalido, 400)
  }

  const cnpjLimpo = cnpj.replace(/\D/g, '')

  if (!area_atuacao || !validarAreaAtuacao(area_atuacao)) {
    return errorResponse(mensagensErro.area_invalida, 400)
  }

  if (!['starter', 'profissional', 'enterprise'].includes(plano)) {
    return errorResponse(mensagensErro.plano_invalido, 400)
  }

  if (!email_admin || !validarEmail(email_admin)) {
    return errorResponse(mensagensErro.email_invalido, 400)
  }

  // ==========================================
  // VERIFICAR CNPJ DUPLICADO
  // ==========================================

  const cnpjExistente = await pool.query('SELECT id FROM empresas WHERE cnpj = $1', [cnpjLimpo])
  if (cnpjExistente.rows.length > 0) {
    return errorResponse(mensagensErro.cnpj_duplicado, 400)
  }

  // ==========================================
  // LOOKUP DO USUÁRIO ADMIN
  // ==========================================

  const { rows: usuariosExistentes } = await pool.query(
    'SELECT id, email, nome_completo, role FROM users WHERE email = $1 AND ativo = true',
    [email_admin],
  )

  const usuarioJaExiste = usuariosExistentes.length > 0
  let usuarioAdminExistente = usuariosExistentes[0] ?? null

  // Se o usuário não existe, senha_admin é obrigatória para criá-lo
  if (!usuarioJaExiste) {
    if (!senha_admin) {
      return errorResponse(
        'Usuário não encontrado. Informe uma senha para criar a conta do administrador.',
        400,
      )
    }
    const validacaoSenha = validarSenha(senha_admin)
    if (!validacaoSenha.valida) {
      return errorResponse(`Senha fraca: ${validacaoSenha.erros.join(', ')}`, 400)
    }
  }

  // ==========================================
  // CRIAR EMPRESA + VINCULAR ADMIN (transação atômica)
  // ==========================================

  const permissoesAdmin = {
    vagas: { ver: true, criar: true, editar: true, excluir: true, convidar: false },
    candidatos: { ver: true, criar: true, editar: true, excluir: true, convidar: false },
    usuarios: { ver: true, criar: true, editar: true, excluir: true, convidar: true },
    empresa: { ver: true, criar: false, editar: true, excluir: false, convidar: false },
    testes: { ver: true, criar: true, editar: true, excluir: true, convidar: false },
    feedbacks: { ver: true, criar: true, editar: true, excluir: true, convidar: false },
    relatorios: { ver: true, criar: true, editar: false, excluir: false, convidar: false },
  }

  const client = await pool.connect()
  let empresa: Record<string, unknown>
  let usuarioAdmin: Record<string, unknown>
  let discTestResult: Record<string, unknown> | null = null

  try {
    await client.query('BEGIN')

    const { rows: empresaRows } = await client.query(
      `INSERT INTO empresas (nome, segmento, cnpj, email_contato, telefone, plano, criado_por)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [nome, area_atuacao, cnpjLimpo, email_contato || null, telefone || null, plano, user.id],
    )
    empresa = empresaRows[0]

    if (usuarioJaExiste) {
      // Vincula usuário existente à nova empresa
      await client.query(
        `INSERT INTO user_empresas (user_id, empresa_id, role)
         VALUES ($1, $2, 'admin')
         ON CONFLICT (user_id, empresa_id) DO UPDATE SET ativo = true`,
        [usuarioAdminExistente.id, empresa.id],
      )
      usuarioAdmin = usuarioAdminExistente
    } else {
      // Cria novo usuário e já vincula
      const senhaHash = await bcrypt.hash(senha_admin, 10)
      const { rows: usuarioRows } = await client.query(
        `INSERT INTO users (email, password_hash, nome_completo, role, empresa_id, empresa_nome, permissoes, ativo, criado_por)
         VALUES ($1, $2, $3, 'admin', $4, $5, $6, true, $7)
         RETURNING id, email, nome_completo, role, empresa_id`,
        [
          email_admin,
          senhaHash,
          email_admin.split('@')[0],
          empresa.id,
          nome,
          JSON.stringify(permissoesAdmin),
          user.id,
        ],
      )
      usuarioAdmin = usuarioRows[0]

      await client.query(
        `INSERT INTO user_empresas (user_id, empresa_id, role)
         VALUES ($1, $2, 'admin')
         ON CONFLICT DO NOTHING`,
        [usuarioAdmin.id, empresa.id],
      )
    }

    // Create default DISC test template for the company
    discTestResult = await createDefaultDiscTest(client, empresa.id as string)

    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    console.error('Erro ao criar empresa + admin:', error)
    return errorResponse(mensagensErro.empresa_nao_criada, 500)
  } finally {
    client.release()
  }

  // ==========================================
  // RESPOSTA
  // ==========================================

  const mensagem = usuarioJaExiste
    ? `Empresa criada e vinculada ao usuário ${email_admin}. Um teste DISC padrão foi criado.`
    : 'Empresa criada com sucesso! Um teste DISC padrão foi criado. O usuário admin já pode fazer login.'

  return successResponse(
    {
      empresa: {
        id: empresa.id,
        nome: empresa.nome,
        cnpj: empresa.cnpj,
        segmento: empresa.segmento,
        plano: empresa.plano,
        status: empresa.status,
        data_cadastro: empresa.data_cadastro,
      },
      admin: {
        id: usuarioAdmin.id,
        email: usuarioAdmin.email,
        role: usuarioAdmin.role,
        criado: !usuarioJaExiste,
      },
      teste_disc: discTestResult
        ? {
            templateId: discTestResult.templateId,
            nome: discTestResult.templateName,
            questoes: discTestResult.questionsCount,
          }
        : null,
      mensagem,
    },
    201,
  )
}

export const POST = withErrorHandler(handlePOST)
