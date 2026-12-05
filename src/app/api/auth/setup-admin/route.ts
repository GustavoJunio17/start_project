import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { timingSafeEqual } from 'node:crypto'
import pool from '@/lib/db/pool'
import { checkRateLimit, getClientIp } from '@/lib/auth/rate-limit'

const isProduction = process.env.NODE_ENV === 'production'
const SETUP_SECRET = process.env.SETUP_SECRET || (isProduction ? '' : 'startpro-setup-2026')

if (isProduction && !process.env.SETUP_SECRET) {
  throw new Error('SETUP_SECRET environment variable is required in production')
}
const DB_UNAVAILABLE_MESSAGE = 'Banco de dados indisponivel. Inicie o Postgres e tente novamente.'

function isDbConnectionRefused(error: unknown) {
  const err = error as { code?: string; errors?: Array<{ code?: string }>; message?: string }

  if (err?.code === 'ECONNREFUSED') return true
  if (Array.isArray(err?.errors) && err.errors.some(cause => cause?.code === 'ECONNREFUSED')) return true
  return typeof err?.message === 'string' && err.message.includes('ECONNREFUSED')
}

// Comparação de tamanho fixo — não vaza o segredo por tempo de resposta.
function segredoConfere(recebido: unknown): boolean {
  if (typeof recebido !== 'string' || !SETUP_SECRET) return false
  const a = Buffer.from(recebido)
  const b = Buffer.from(SETUP_SECRET)
  return a.length === b.length && timingSafeEqual(a, b)
}

export async function POST(request: NextRequest) {
  try {
    // Chute de segredo: poucas tentativas por IP.
    if (!checkRateLimit(`setup-admin:${getClientIp(request)}`, 5, 15 * 60 * 1000)) {
      return NextResponse.json({ error: 'Muitas tentativas. Aguarde 15 minutos.' }, { status: 429 })
    }

    const { nome, email, password, role, secret } = await request.json()

    if (!segredoConfere(secret)) {
      return NextResponse.json({ error: 'Codigo secreto invalido' }, { status: 403 })
    }

    if (!nome || !email || !password || !role) {
      return NextResponse.json({ error: 'Todos os campos sao obrigatorios' }, { status: 400 })
    }

    if (!['super_admin', 'super_gestor', 'admin'].includes(role)) {
      return NextResponse.json({ error: 'Role invalida. Apenas super_admin, super_gestor e admin' }, { status: 400 })
    }

    if (password.length < 8) {
      return NextResponse.json({ error: 'Senha deve ter no minimo 8 caracteres' }, { status: 400 })
    }

    // O primeiro super_admin nasce aqui; os seguintes são criados pelo painel
    // (/admin). Assim o SETUP_SECRET deixa de ser uma chave-mestra permanente.
    if (role === 'super_admin') {
      const { rows: jaExiste } = await pool.query("SELECT 1 FROM users WHERE role = 'super_admin' LIMIT 1")
      if (jaExiste.length > 0) {
        return NextResponse.json({ error: 'Ja existe um super_admin. Crie novos pelo painel.' }, { status: 403 })
      }
    }

    const { rows: existing } = await pool.query('SELECT id FROM users WHERE email = $1', [email])
    if (existing.length > 0) {
      return NextResponse.json({ error: 'E-mail ja cadastrado' }, { status: 409 })
    }

    const passwordHash = await bcrypt.hash(password, 10)

    const { rows } = await pool.query(
      `INSERT INTO users (email, password_hash, nome_completo, role)
       VALUES ($1, $2, $3, $4::role_type)
       RETURNING id, email, nome_completo, role`,
      [email, passwordHash, nome, role],
    )

    return NextResponse.json({ user: rows[0] })
  } catch (error) {
    console.error('[setup-admin] failed to create admin', error)

    if (isDbConnectionRefused(error)) {
      return NextResponse.json({ error: DB_UNAVAILABLE_MESSAGE }, { status: 503 })
    }

    return NextResponse.json({ error: 'Erro interno ao criar conta administrativa' }, { status: 500 })
  }
}
