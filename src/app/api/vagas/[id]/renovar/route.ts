import { NextRequest } from 'next/server'
import { getServerUser } from '@/lib/auth/session'
import { successResponse, errorResponse, withErrorHandler } from '@/lib/auth/api-helpers'
import { canManageVagas } from '@/lib/auth/permissions'
import type { Role } from '@/types/database'
import pool from '@/lib/db/pool'

async function handlePOST(req: NextRequest, context?: { params?: Promise<{ id: string }> }) {
  const params = await context?.params
  if (!params?.id) return errorResponse('ID da vaga nao fornecido', 400)

  const user = await getServerUser()
  if (!user) return errorResponse('Nao autenticado', 401)
  if (!canManageVagas(user.role as Role)) return errorResponse('Sem permissao', 403)

  const body = await req.json()
  const { data_limite } = body

  if (!data_limite) return errorResponse('Nova data limite e obrigatoria', 400)

  const vagaResult = await pool.query('SELECT * FROM vagas WHERE id = $1', [params.id])
  if (vagaResult.rows.length === 0) return errorResponse('Vaga nao encontrada', 404)

  const vaga = vagaResult.rows[0]

  if (user.role !== 'super_admin' && user.role !== 'gestor_admin') {
    if (vaga.empresa_id !== user.empresa_id) return errorResponse('Sem permissao para esta vaga', 403)
  }

  if (vaga.status !== 'encerrada') return errorResponse('Apenas vagas encerradas podem ser renovadas', 400)

  const result = await pool.query(
    `INSERT INTO vagas (
      empresa_id, titulo, descricao, requisitos, categoria, perfil_disc_ideal,
      status, criado_por, modelo_trabalho, regime, salario, hard_skills, idiomas,
      escolaridade_minima, departamento, data_limite, quantidade_vagas, beneficios,
      diferenciais, perguntas_triagem, template_testes_ids
    ) VALUES (
      $1, $2, $3, $4, $5, $6, 'rascunho', $7, $8, $9, $10, $11, $12,
      $13, $14, $15, $16, $17, $18, $19, $20
    ) RETURNING *`,
    [
      vaga.empresa_id,
      vaga.titulo,
      vaga.descricao,
      vaga.requisitos,
      vaga.categoria,
      vaga.perfil_disc_ideal ? JSON.stringify(vaga.perfil_disc_ideal) : null,
      user.id,
      vaga.modelo_trabalho,
      vaga.regime,
      vaga.salario,
      vaga.hard_skills,
      vaga.idiomas ? JSON.stringify(vaga.idiomas) : null,
      vaga.escolaridade_minima,
      vaga.departamento,
      data_limite,
      vaga.quantidade_vagas,
      vaga.beneficios,
      vaga.diferenciais,
      vaga.perguntas_triagem ? JSON.stringify(vaga.perguntas_triagem) : null,
      vaga.template_testes_ids,
    ]
  )

  return successResponse(result.rows[0], 201)
}

export const POST = withErrorHandler(handlePOST)
