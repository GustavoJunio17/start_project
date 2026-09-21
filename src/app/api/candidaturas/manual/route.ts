import { NextRequest, NextResponse } from 'next/server'
import { getServerUser } from '@/lib/auth/session'
import pool from '@/lib/db/pool'
import { validateCpf } from '@/lib/cpf'
import { validateEmail } from '@/lib/utils/masks'

export async function POST(request: NextRequest) {
  const user = await getServerUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!user.empresa_id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const formData = await request.formData()
  const nome = formData.get('nome') as string
  const email = formData.get('email') as string
  const telefone = formData.get('telefone') as string
  const vaga_id = formData.get('vaga_id') as string
  const cpf = (formData.get('cpf') as string)?.replace(/\D/g, '') || null
  const linkedin = formData.get('linkedin') as string
  const pretensao_salarial = formData.get('pretensao_salarial') as string
  const mensagem = formData.get('mensagem') as string
  const curriculoFile = formData.get('curriculo') as File | null

  if (!nome?.trim() || !email?.trim() || !telefone?.trim() || !vaga_id) {
    return NextResponse.json({ error: 'nome, email, telefone e vaga_id são obrigatórios' }, { status: 400 })
  }

  if (!validateEmail(email)) {
    return NextResponse.json({ error: 'Email inválido' }, { status: 400 })
  }

  if (cpf && !validateCpf(cpf)) {
    return NextResponse.json({ error: 'CPF inválido' }, { status: 400 })
  }

  const { rows: vagaRows } = await pool.query(
    'SELECT id FROM vagas WHERE id = $1 AND empresa_id = $2',
    [vaga_id, user.empresa_id]
  )

  if (vagaRows.length === 0) {
    return NextResponse.json({ error: 'Vaga não encontrada' }, { status: 404 })
  }

  let curriculoData: Buffer | null = null
  let curriculoNome: string | null = null
  if (curriculoFile && curriculoFile.size > 0) {
    curriculoData = Buffer.from(await curriculoFile.arrayBuffer())
    curriculoNome = curriculoFile.name
  }

  const { rows } = await pool.query(
    `INSERT INTO candidaturas (vaga_id, nome, email, telefone, cpf, linkedin, pretensao_salarial, mensagem, curriculo, curriculo_nome, status, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'pendente', NOW())
     RETURNING id`,
    [vaga_id, nome.trim(), email.trim(), telefone.trim(), cpf, linkedin || null, pretensao_salarial || null, mensagem || null, curriculoData, curriculoNome]
  )

  return NextResponse.json({ id: rows[0].id }, { status: 201 })
}
