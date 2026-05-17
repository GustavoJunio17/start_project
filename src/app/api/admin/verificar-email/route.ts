import { NextRequest, NextResponse } from 'next/server'
import { getServerUser } from '@/lib/auth/session'
import pool from '@/lib/db/pool'

export async function GET(request: NextRequest) {
  const user = await getServerUser()
  if (!user || (user.role !== 'super_admin' && user.role !== 'super_gestor')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const email = request.nextUrl.searchParams.get('email')
  if (!email) {
    return NextResponse.json({ error: 'email é obrigatório' }, { status: 400 })
  }

  const { rows } = await pool.query(
    'SELECT id, nome_completo, email, role FROM users WHERE email = $1 AND ativo = true',
    [email],
  )

  if (rows.length === 0) {
    return NextResponse.json({ existe: false })
  }

  return NextResponse.json({
    existe: true,
    usuario: {
      id: rows[0].id,
      nome: rows[0].nome_completo,
      email: rows[0].email,
      role: rows[0].role,
    },
  })
}
