import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import pool from '@/lib/db/pool'
import { signToken, AUTH_COOKIE, COOKIE_OPTIONS } from '@/lib/auth/jwt'
import { checkRateLimit, getClientIp } from '@/lib/auth/rate-limit'

export async function POST(request: NextRequest) {
  const ip = getClientIp(request)
  if (!checkRateLimit(`login:${ip}`, 5, 15 * 60 * 1000)) {
    return NextResponse.json(
      { error: 'Muitas tentativas de login. Aguarde 15 minutos.' },
      { status: 429 },
    )
  }

  const { email, password } = await request.json()

  if (!email || !password) {
    return NextResponse.json({ error: 'E-mail e senha obrigatorios' }, { status: 400 })
  }

  const { rows } = await pool.query(
    'SELECT id, email, password_hash, nome_completo, role, empresa_id, ativo FROM users WHERE email = $1',
    [email],
  )

  const user = rows[0]
  if (!user) {
    return NextResponse.json({ error: 'Credenciais invalidas' }, { status: 401 })
  }

  if (!user.ativo) {
    return NextResponse.json({ error: 'Conta desativada' }, { status: 403 })
  }

  if (!user.password_hash) {
    return NextResponse.json({ error: 'Credenciais invalidas' }, { status: 401 })
  }

  const valid = await bcrypt.compare(password, user.password_hash)
  if (!valid) {
    return NextResponse.json({ error: 'Credenciais invalidas' }, { status: 401 })
  }

  // Update ultimo_login
  await pool.query('UPDATE users SET ultimo_login = now() WHERE id = $1', [user.id])

  // Busca empresas vinculadas ao usuário (roles de empresa)
  const { rows: empresasVinculadas } = await pool.query(
    `SELECT ue.empresa_id, e.nome, e.logo_url, e.segmento, e.plano
     FROM user_empresas ue
     JOIN empresas e ON e.id = ue.empresa_id
     WHERE ue.user_id = $1 AND ue.ativo = true AND e.status = 'ativa'
     ORDER BY e.nome`,
    [user.id],
  )

  // Usuário com múltiplas empresas: devolve lista para o frontend selecionar
  if (empresasVinculadas.length > 1) {
    // JWT temporário sem empresa_id — só valida a identidade
    const tokenTemp = signToken({ userId: user.id, email: user.email, role: user.role })
    const response = NextResponse.json({
      success: true,
      requiresEmpresaSelection: true,
      empresas: empresasVinculadas,
      data: {
        id: user.id,
        email: user.email,
        nome_completo: user.nome_completo,
        role: user.role,
      },
    })
    response.cookies.set(AUTH_COOKIE, tokenTemp, COOKIE_OPTIONS)
    return response
  }

  // Empresa única: auto-seleciona
  const empresaId = empresasVinculadas[0]?.empresa_id ?? user.empresa_id ?? null
  const token = signToken({ userId: user.id, email: user.email, role: user.role, empresa_id: empresaId ?? undefined })

  const response = NextResponse.json({
    success: true,
    data: {
      id: user.id,
      email: user.email,
      nome_completo: user.nome_completo,
      role: user.role,
      empresa_id: empresaId,
    },
  })

  response.cookies.set(AUTH_COOKIE, token, COOKIE_OPTIONS)

  return response
}
