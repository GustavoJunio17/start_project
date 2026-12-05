import { timingSafeEqual } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db/pool'

// Sem CRON_SECRET o valor esperado virava "Bearer undefined" e qualquer um
// passava. Agora, sem o segredo configurado, a rota recusa tudo.
function autorizado(header: string | null): boolean {
  const segredo = process.env.CRON_SECRET
  if (!segredo) return false
  const esperado = Buffer.from(`Bearer ${segredo}`)
  const recebido = Buffer.from(header ?? '')
  return esperado.length === recebido.length && timingSafeEqual(esperado, recebido)
}

export async function GET(request: NextRequest) {
  if (!autorizado(request.headers.get('authorization'))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const result = await pool.query(`
    UPDATE vagas
    SET status = 'encerrada'
    WHERE status IN ('aberta', 'pausada')
      AND data_limite IS NOT NULL
      AND data_limite < CURRENT_DATE
    RETURNING id, titulo, data_limite
  `)

  return NextResponse.json({
    encerradas: result.rowCount,
    vagas: result.rows,
  })
}
