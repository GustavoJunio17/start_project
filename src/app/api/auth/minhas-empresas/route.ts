import { NextResponse } from 'next/server'
import { getServerUser } from '@/lib/auth/session'
import pool from '@/lib/db/pool'

export async function GET() {
  const user = await getServerUser()
  if (!user) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  }

  const { rows } = await pool.query(
    `SELECT ue.empresa_id, e.nome, e.logo_url, e.segmento, e.plano
     FROM user_empresas ue
     JOIN empresas e ON e.id = ue.empresa_id
     WHERE ue.user_id = $1 AND ue.ativo = true AND e.status = 'ativa'
     ORDER BY e.nome`,
    [user.id],
  )

  return NextResponse.json({ success: true, data: rows })
}
