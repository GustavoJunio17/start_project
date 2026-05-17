import { cookies } from 'next/headers'
import { AUTH_COOKIE, verifyToken, type JwtPayload } from './jwt'
import pool from '../db/pool'

/**
 * Get the current authenticated user from the JWT cookie (server-side only).
 * Returns the full user profile or null.
 */
export async function getServerUser() {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get(AUTH_COOKIE)?.value

    if (!token) {
      console.log('[getServerUser] No token found in cookies')
      return null
    }

    const payload = verifyToken(token)
    if (!payload) {
      console.log('[getServerUser] Invalid token')
      return null
    }

    // Se o JWT carrega empresa_id (selecionada na sessão), usa ela; senão cai no campo do usuário
    const jwtEmpresaId = payload.empresa_id ?? null

    const { rows } = await pool.query(
      `SELECT
         u.id, u.email, u.nome_completo, u.role,
         COALESCE($2::uuid, u.empresa_id) AS empresa_id,
         COALESCE(e.nome, u.empresa_nome)  AS empresa_nome,
         u.permissoes, u.avatar_url, u.telefone, u.tema_preferido,
         u.ativo, u.perfil_completo, u.created_at, u.updated_at, u.ultimo_login
       FROM users u
       LEFT JOIN empresas e ON e.id = COALESCE($2::uuid, u.empresa_id)
       WHERE u.id = $1 AND u.ativo = true`,
      [payload.userId, jwtEmpresaId],
    )

    return rows[0] ?? null
  } catch (error) {
    console.error('[getServerUser] Error:', error)
    return null
  }
}

/**
 * Get just the JWT payload without a DB roundtrip (server-side).
 */
export async function getServerSession(): Promise<JwtPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(AUTH_COOKIE)?.value
  if (!token) return null
  return verifyToken(token)
}
