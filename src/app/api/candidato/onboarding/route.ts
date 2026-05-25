import { NextRequest, NextResponse } from 'next/server'
import { getServerUser } from '@/lib/auth/session'
import pool from '@/lib/db/pool'
import { validateCpf } from '@/lib/cpf'

export async function POST(request: NextRequest) {
  const user = await getServerUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (user.role !== 'candidato') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await request.json()
  const { step } = body

  try {
    if (step === 'dados_pessoais') {
      const { cpf, data_nascimento, cidade, estado, linkedin_url } = body
      if (!cpf) {
        return NextResponse.json({ error: 'CPF é obrigatório' }, { status: 400 })
      }
      if (!validateCpf(cpf)) {
        return NextResponse.json({ error: 'CPF inválido' }, { status: 400 })
      }
      await pool.query(
        `UPDATE users SET cpf = $1, data_nascimento = $2, cidade = $3, estado = $4, linkedin_url = $5, updated_at = now()
         WHERE id = $6`,
        [cpf || null, data_nascimento || null, cidade || null, estado || null, linkedin_url || null, user.id],
      )
    } else if (step === 'formacao') {
      const { formacoes } = body as { formacoes: Array<{
        instituicao: string; curso?: string; grau?: string
        status_formacao?: string; data_inicio?: string; data_conclusao?: string
      }> }
      await pool.query('DELETE FROM candidato_formacoes WHERE user_id = $1', [user.id])
      for (const f of formacoes) {
        if (!f.instituicao?.trim()) continue
        await pool.query(
          `INSERT INTO candidato_formacoes (user_id, instituicao, curso, grau, status_formacao, data_inicio, data_conclusao)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [user.id, f.instituicao, f.curso || null, f.grau || null, f.status_formacao || null, f.data_inicio || null, f.data_conclusao || null],
        )
      }
    } else if (step === 'experiencia') {
      const { experiencias } = body as { experiencias: Array<{
        empresa: string; cargo: string; tipo?: string
        data_inicio?: string; data_fim?: string; trabalha_atualmente?: boolean; descricao?: string
      }> }
      await pool.query('DELETE FROM candidato_experiencias WHERE user_id = $1', [user.id])
      for (const e of experiencias) {
        if (!e.empresa?.trim() || !e.cargo?.trim()) continue
        await pool.query(
          `INSERT INTO candidato_experiencias (user_id, empresa, cargo, tipo, data_inicio, data_fim, trabalha_atualmente, descricao)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [user.id, e.empresa, e.cargo, e.tipo || null, e.data_inicio || null, e.data_fim || null, e.trabalha_atualmente ?? false, e.descricao || null],
        )
      }
    } else if (step === 'preferencias') {
      const { area_desejada, modalidade, pretensao_salarial, disponibilidade, tipo_vaga } = body
      await pool.query(
        `INSERT INTO candidato_preferencias (user_id, area_desejada, modalidade, pretensao_salarial, disponibilidade, tipo_vaga)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (user_id) DO UPDATE SET
           area_desejada = EXCLUDED.area_desejada,
           modalidade = EXCLUDED.modalidade,
           pretensao_salarial = EXCLUDED.pretensao_salarial,
           disponibilidade = EXCLUDED.disponibilidade,
           tipo_vaga = EXCLUDED.tipo_vaga,
           updated_at = now()`,
        [user.id, area_desejada || null, modalidade || null, pretensao_salarial || null, disponibilidade || null, tipo_vaga || null],
      )
      await pool.query('UPDATE users SET perfil_completo = true, updated_at = now() WHERE id = $1', [user.id])
    } else {
      return NextResponse.json({ error: 'Step inválido' }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[onboarding]', error)
    return NextResponse.json({ error: 'Erro ao salvar dados' }, { status: 500 })
  }
}
