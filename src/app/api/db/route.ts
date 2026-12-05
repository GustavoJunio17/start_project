import { NextRequest, NextResponse } from 'next/server'
import { getServerUser } from '@/lib/auth/session'
import { buildAndRunQuery, type ScopeSpec } from '@/lib/db/query-executor'
import pool from '@/lib/db/pool'
import { checkRateLimit, getClientIp } from '@/lib/auth/rate-limit'
import type { Role } from '@/types/database'

type QueryType = 'select' | 'insert' | 'update' | 'delete'
const QUERY_TYPES: readonly string[] = ['select', 'insert', 'update', 'delete']

const SUPER: Role[] = ['super_admin', 'super_gestor']
const ADMIN: Role[] = [...SUPER, 'admin']
const GESTOR: Role[] = [...ADMIN, 'gestor_rh']
const ALL: Role[] = [...GESTOR, 'colaborador', 'candidato']

interface TablePolicy {
  read: Role[]
  write: Role[]
  delete: Role[]
  /** Leitura e escrita presas à empresa da sessão. */
  tenanted: boolean
  /** Só escrita/remoção presa à empresa (leitura segue aberta: ex. perguntas globais com empresa_id nulo). */
  tenantedWrite?: boolean
}

const POLICIES: Record<string, TablePolicy> = {
  empresas:            { read: ADMIN,  write: SUPER,                    delete: SUPER,  tenanted: true  },
  users:               { read: SUPER,  write: SUPER,                    delete: SUPER,  tenanted: false },
  vagas:               { read: ALL,    write: GESTOR,                   delete: GESTOR, tenanted: true  },
  candidatos:          { read: ALL,    write: [...GESTOR, 'candidato'], delete: GESTOR, tenanted: true  },
  colaboradores:       { read: ALL,    write: GESTOR,                   delete: GESTOR, tenanted: true  },
  cargos_departamentos: { read: ALL,    write: GESTOR,                  delete: GESTOR, tenanted: true  },
  gestor_rh_setores:   { read: ALL,    write: ADMIN,                    delete: ADMIN,  tenanted: true  },
  questoes_disc:       { read: ALL,    write: ADMIN,                    delete: ADMIN,  tenanted: false, tenantedWrite: true },
  templates_testes:    { read: GESTOR, write: GESTOR,                   delete: GESTOR, tenanted: true  },
  // Sem empresa_id própria: o escopo vem de candidato_id/colaborador_id (ver escoparRespostas).
  respostas_teste:     { read: ALL,    write: ALL,                      delete: ADMIN,  tenanted: false },
  feedbacks:           { read: GESTOR, write: GESTOR,                   delete: GESTOR, tenanted: true  },
  agendamentos:        { read: GESTOR, write: GESTOR,                   delete: GESTOR, tenanted: true  },
  pdis:                { read: GESTOR, write: GESTOR,                   delete: GESTOR, tenanted: true  },
  onboardings:         { read: GESTOR, write: GESTOR,                   delete: GESTOR, tenanted: true  },
  treinamentos_ia:     { read: ALL,    write: GESTOR,                   delete: GESTOR, tenanted: true  },
  notificacoes_vaga:   { read: GESTOR, write: [...GESTOR, 'candidato'], delete: GESTOR, tenanted: true  },
  alertas_automaticos: { read: ADMIN,  write: ADMIN,                    delete: ADMIN,  tenanted: true  },
  convites:            { read: ADMIN,  write: ADMIN,                    delete: ADMIN,  tenanted: true  },
}

// Campos que o candidato nunca altera na própria candidatura (status é do RH).
const CAMPOS_PROTEGIDOS_CANDIDATO = ['id', 'user_id', 'empresa_id', 'vaga_id', 'status_candidatura']

function deny(msg: string, status = 403) {
  return NextResponse.json({ data: null, error: { message: msg }, count: null }, { status })
}

type SessionUser = NonNullable<Awaited<ReturnType<typeof getServerUser>>>
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Desc = any

/**
 * respostas_teste não tem empresa_id: pertence a um candidato ou a um
 * colaborador. Sem este escopo, qualquer candidato logado lia e alterava os
 * testes DISC de todas as empresas. Devolve uma resposta de erro, ou null.
 */
async function escoparRespostas(user: SessionUser, role: Role, type: QueryType, desc: Desc): Promise<NextResponse | null> {
  const dono = role === 'candidato' ? 'candidatos' : role === 'colaborador' ? 'colaboradores' : null

  if (dono) {
    // Quem faz o teste só consulta os próprios e registra um novo.
    if (type !== 'select' && type !== 'insert') return deny('Sem permissao para alterar respostas')
    const coluna = dono === 'candidatos' ? 'candidato_id' : 'colaborador_id'
    const outra = dono === 'candidatos' ? 'colaborador_id' : 'candidato_id'

    if (type === 'select') {
      desc.scopes = [{ column: coluna, viaTable: dono, viaColumn: 'id', whereColumn: 'user_id', value: user.id }] satisfies ScopeSpec[]
      return null
    }
    const alvo = desc.body?.[coluna]
    if (typeof alvo !== 'string') return deny('Informe de quem e a resposta', 400)
    const { rows } = await pool.query(`SELECT 1 FROM ${dono} WHERE id = $1 AND user_id = $2`, [alvo, user.id])
    if (rows.length === 0) return deny('Resposta de outra pessoa')
    delete desc.body[outra]
    return null
  }

  // Admin/gestor da empresa: só respostas de candidatos e colaboradores dela.
  const empresaId = user.empresa_id as string | null
  if (!empresaId) return deny('Sem empresa_id na sessao')
  desc.scopes = [
    { column: 'candidato_id', viaTable: 'candidatos', viaColumn: 'id', whereColumn: 'empresa_id', value: empresaId },
    { column: 'colaborador_id', viaTable: 'colaboradores', viaColumn: 'id', whereColumn: 'empresa_id', value: empresaId },
  ] satisfies ScopeSpec[]

  if (type === 'insert') {
    const body = desc.body ?? {}
    const checks: [string, string][] = [['candidatos', body.candidato_id], ['colaboradores', body.colaborador_id]]
    const informado = checks.filter(([, id]) => id != null)
    if (informado.length === 0) return deny('Informe de quem e a resposta', 400)
    for (const [tabela, id] of informado) {
      const { rows } = await pool.query(`SELECT 1 FROM ${tabela} WHERE id = $1 AND empresa_id = $2`, [id, empresaId])
      if (rows.length === 0) return deny('Resposta de outra empresa')
    }
  }
  if (type === 'update' && desc.body) {
    // Não deixa "mover" a resposta para o candidato/colaborador de outra empresa.
    delete desc.body.candidato_id
    delete desc.body.colaborador_id
  }
  return null
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request)
  if (!checkRateLimit(`db:${ip}`, 120, 60_000)) {
    return deny('Muitas requisicoes. Tente novamente.', 429)
  }

  const user = await getServerUser()
  if (!user) return deny('Nao autenticado', 401)

  let desc: Desc
  try {
    desc = await request.json()
  } catch {
    return deny('JSON invalido', 400)
  }
  if (!desc || typeof desc !== 'object') return deny('Consulta invalida', 400)

  const table: string = desc.table
  const type: QueryType = desc.type
  if (typeof table !== 'string' || !QUERY_TYPES.includes(type)) return deny('Consulta invalida', 400)

  // Escopo é coisa do servidor: o que vier do cliente é descartado.
  delete desc.scopes
  if (!Array.isArray(desc.filters)) desc.filters = []

  const role = user.role as Role
  const isSuper = SUPER.includes(role)

  const policy = POLICIES[table]
  if (!policy) return deny(`Tabela nao permitida: ${table}`)

  const allowedRoles: Role[] =
    type === 'select' ? policy.read :
    type === 'delete' ? policy.delete :
    policy.write

  if (!allowedRoles.includes(role)) {
    return deny(`Sem permissao para ${type} em ${table}`)
  }

  try {
    // Candidato role: special scoping rules (no empresa_id in session)
    if (role === 'candidato') {
      if (table === 'vagas' && type === 'select') {
        // candidatos can read all open vagas — no tenant filter needed
      } else if (table === 'candidatos') {
        if (type === 'insert') {
          // A candidatura é sempre do próprio usuário, na empresa da vaga.
          if (!desc.body) return deny('Sem corpo para insert', 400)
          desc.body.user_id = user.id
          if (desc.body.vaga_id) {
            const { rows } = await pool.query('SELECT empresa_id FROM vagas WHERE id = $1', [desc.body.vaga_id])
            if (rows.length === 0) return deny('Vaga nao encontrada', 404)
            desc.body.empresa_id = rows[0].empresa_id
          }
        } else {
          // select e update: só as próprias candidaturas (sem isso, um update
          // sem filtro atingia a tabela inteira, de todas as empresas).
          desc.filters = [...desc.filters, { column: 'user_id', op: 'eq', value: user.id }]
          if (type === 'update' && desc.body) {
            for (const campo of CAMPOS_PROTEGIDOS_CANDIDATO) delete desc.body[campo]
          }
        }
      } else if (policy.tenanted) {
        // other tenanted tables not explicitly handled above are blocked for candidatos
        return deny(`Sem permissao para ${type} em ${table}`)
      }
    // Enforce tenant scoping for non-super roles on tenanted tables
    } else if (!isSuper && (policy.tenanted || (policy.tenantedWrite && type !== 'select'))) {
      const empresaId = user.empresa_id as string | null
      if (!empresaId) return deny('Sem empresa_id na sessao')

      if (type === 'select' || type === 'update' || type === 'delete') {
        desc.filters = [...desc.filters, { column: 'empresa_id', op: 'eq', value: empresaId }]
      }

      if (type === 'update' && desc.body && 'empresa_id' in desc.body && desc.body.empresa_id !== empresaId) {
        // Sem isso dava para "empurrar" linhas da própria empresa para outra.
        return deny('Nao e possivel mover dados para outra empresa')
      }

      if (type === 'insert' && desc.body) {
        if (desc.body.empresa_id && desc.body.empresa_id !== empresaId) {
          return deny('Nao e possivel inserir dados de outra empresa')
        }
        desc.body.empresa_id = empresaId
      }
    }

    if (table === 'respostas_teste' && !isSuper) {
      const negado = await escoparRespostas(user, role, type, desc)
      if (negado) return negado
    }
  } catch (err) {
    console.error('[api/db] erro ao aplicar escopo', err)
    return deny('Consulta invalida', 400)
  }

  const result = await buildAndRunQuery(desc)
  return NextResponse.json(result)
}
