import { NextRequest, NextResponse } from 'next/server'
import { getServerUser } from '@/lib/auth/session'
import pool from '@/lib/db/pool'

export async function GET() {
  const user = await getServerUser()
  if (!user) {
    return NextResponse.json({ success: false, data: null }, { status: 401 })
  }
  return NextResponse.json({ success: true, data: user })
}

export async function PATCH(request: NextRequest) {
  const user = await getServerUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { nome_completo, telefone } = await request.json()
  if (!nome_completo?.trim()) return NextResponse.json({ error: 'Nome obrigatório' }, { status: 400 })

  await pool.query(
    'UPDATE users SET nome_completo = $1, telefone = $2, updated_at = now() WHERE id = $3',
    [nome_completo.trim(), telefone || null, user.id],
  )

  return NextResponse.json({ success: true })
}
