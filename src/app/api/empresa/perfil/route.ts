import { NextRequest, NextResponse } from 'next/server'
import { getServerUser } from '@/lib/auth/session'
import pool from '@/lib/db/pool'

export async function GET() {
  const user = await getServerUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!user.empresa_id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { rows } = await pool.query(
    'SELECT id, nome, cnpj, segmento, categoria, email_contato, telefone, logo_url, status, plano, data_cadastro FROM empresas WHERE id = $1',
    [user.empresa_id],
  )

  if (rows.length === 0) return NextResponse.json({ error: 'Empresa não encontrada' }, { status: 404 })

  return NextResponse.json(rows[0])
}

export async function PATCH(request: NextRequest) {
  const user = await getServerUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!user.empresa_id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  if (user.role !== 'admin') return NextResponse.json({ error: 'Apenas administradores podem editar os dados da empresa' }, { status: 403 })

  const body = await request.json()
  const { nome, cnpj, segmento, email_contato, telefone } = body

  const validSegmentos = ['Saude', 'Varejo', 'Digital', 'Educacao', 'Industria', 'Servicos', 'Outros']
  const updates: string[] = []
  const values: unknown[] = []
  let p = 1

  if (nome !== undefined) { updates.push(`nome = $${p++}`); values.push(nome.trim()) }
  if (cnpj !== undefined) { updates.push(`cnpj = $${p++}`); values.push(cnpj.trim() || null) }
  if (segmento !== undefined) {
    if (!validSegmentos.includes(segmento)) return NextResponse.json({ error: 'Segmento inválido' }, { status: 400 })
    updates.push(`segmento = $${p++}`); values.push(segmento)
  }
  if (email_contato !== undefined) {
    if (email_contato && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email_contato)) return NextResponse.json({ error: 'E-mail inválido' }, { status: 400 })
    updates.push(`email_contato = $${p++}`); values.push(email_contato || null)
  }
  if (telefone !== undefined) { updates.push(`telefone = $${p++}`); values.push(telefone || null) }

  if (updates.length === 0) return NextResponse.json({ error: 'Nenhum campo para atualizar' }, { status: 400 })

  values.push(user.empresa_id)
  const { rows } = await pool.query(
    `UPDATE empresas SET ${updates.join(', ')} WHERE id = $${p} RETURNING id, nome, cnpj, segmento, email_contato, telefone`,
    values,
  )

  return NextResponse.json({ empresa: rows[0], message: 'Dados atualizados com sucesso' })
}
