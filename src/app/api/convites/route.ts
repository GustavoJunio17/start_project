import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import pool from '@/lib/db/pool'
import { requireRole } from '@/lib/auth/api-helpers'
import { checkRateLimit, getClientIp } from '@/lib/auth/rate-limit'
import { sendEmail, getInviteEmailHTML } from '@/lib/email/resend'

export async function POST(request: NextRequest) {
  const ip = getClientIp(request)
  if (!checkRateLimit(`convites:${ip}`, 20, 60 * 60 * 1000)) {
    return NextResponse.json({ error: 'Muitas tentativas. Aguarde 1 hora.' }, { status: 429 })
  }

  let user
  try {
    user = await requireRole(['super_admin', 'super_gestor', 'admin'])
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Erro'
    if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Nao autenticado' }, { status: 401 })
    return NextResponse.json({ error: 'Sem permissao' }, { status: 403 })
  }

  const { email, role, empresa_id, departamentos } = await request.json()

  if (!email || !role) {
    return NextResponse.json({ error: 'E-mail e role sao obrigatorios' }, { status: 400 })
  }

  if (role === 'gestor_rh' && (!departamentos || departamentos.length === 0)) {
    return NextResponse.json({ error: 'Selecione pelo menos um departamento para o Gestor de RH' }, { status: 400 })
  }

  const validRoles = ['admin', 'gestor_rh', 'colaborador', 'candidato']
  if (!validRoles.includes(role)) {
    return NextResponse.json({ error: `Role invalido. Use: ${validRoles.join(', ')}` }, { status: 400 })
  }

  // Non-super roles can only invite to their own empresa
  const isSuperRole = ['super_admin', 'super_gestor'].includes(user.role)
  const targetEmpresaId = isSuperRole ? (empresa_id || user.empresa_id) : user.empresa_id
  if (!targetEmpresaId) {
    return NextResponse.json({ error: 'empresa_id obrigatorio' }, { status: 400 })
  }

  const token = crypto.randomBytes(32).toString('hex')
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days

  const deptArray = role === 'gestor_rh' ? (departamentos || []) : []

  await pool.query(
    `INSERT INTO convites (email, role, empresa_id, token, criado_por, expira_em, departamentos)
     VALUES ($1, $2::role_type, $3, $4, $5, $6, $7)
     ON CONFLICT (token) DO NOTHING`,
    [email, role, targetEmpresaId, token, user.id, expiresAt, deptArray],
  )

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const inviteUrl = `${appUrl}/auth/register?token=${token}`

  // Buscar nome da empresa para o email
  const { rows: empresaRows } = await pool.query(
    'SELECT nome FROM empresas WHERE id = $1',
    [targetEmpresaId],
  )
  const empresaNome = empresaRows[0]?.nome || 'sua empresa'

  let emailEnviado = false
  try {
    const html = getInviteEmailHTML(inviteUrl, email, role, empresaNome)
    await sendEmail({
      to: email,
      subject: `Você foi convidado para a equipe de ${empresaNome} — Start PRO`,
      html,
    })
    emailEnviado = true
  } catch (error) {
    console.error('[convites] Erro ao enviar email de convite:', error)
  }

  return NextResponse.json({
    message: emailEnviado
      ? `Convite enviado para ${email}`
      : `Convite criado, mas o e-mail não pôde ser enviado. Compartilhe o link manualmente.`,
    emailEnviado,
    inviteUrl: emailEnviado ? undefined : inviteUrl,
  })
}

export async function GET(request: NextRequest) {
  let user
  try {
    user = await requireRole(['super_admin', 'super_gestor', 'admin'])
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Erro'
    if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Nao autenticado' }, { status: 401 })
    return NextResponse.json({ error: 'Sem permissao' }, { status: 403 })
  }

  const isSuperRole = ['super_admin', 'super_gestor'].includes(user.role)
  const { rows } = isSuperRole
    ? await pool.query(`SELECT * FROM convites ORDER BY created_at DESC LIMIT 100`)
    : await pool.query(
        `SELECT * FROM convites WHERE empresa_id = $1 ORDER BY created_at DESC LIMIT 100`,
        [user.empresa_id],
      )

  return NextResponse.json({ data: rows })
}
