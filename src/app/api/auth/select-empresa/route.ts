import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db/pool'
import { signToken, AUTH_COOKIE, COOKIE_OPTIONS } from '@/lib/auth/jwt'
import { getServerUser } from '@/lib/auth/session'

export async function POST(request: NextRequest) {
  const user = await getServerUser()
  if (!user) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  const { empresa_id } = await request.json()
  if (!empresa_id) {
    return NextResponse.json({ error: 'empresa_id é obrigatório' }, { status: 400 })
  }

  // Verifica se o usuário realmente pertence a essa empresa
  const { rows } = await pool.query(
    `SELECT ue.empresa_id, e.nome, e.logo_url, e.segmento, e.plano
     FROM user_empresas ue
     JOIN empresas e ON e.id = ue.empresa_id
     WHERE ue.user_id = $1 AND ue.empresa_id = $2 AND ue.ativo = true AND e.status = 'ativa'`,
    [user.id, empresa_id],
  )

  if (rows.length === 0) {
    return NextResponse.json({ error: 'Empresa não encontrada ou sem permissão' }, { status: 403 })
  }

  const empresa = rows[0]
  const token = signToken({
    userId: user.id,
    email: user.email,
    role: user.role,
    empresa_id,
  })

  const response = NextResponse.json({
    success: true,
    data: {
      id: user.id,
      email: user.email,
      role: user.role,
      empresa_id,
      empresa_nome: empresa.nome,
    },
  })

  response.cookies.set(AUTH_COOKIE, token, COOKIE_OPTIONS)

  return response
}
