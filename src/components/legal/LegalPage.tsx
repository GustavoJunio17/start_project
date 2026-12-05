import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export interface SecaoLegal {
  titulo: string
  /** Cada item vira um parágrafo; começar com "- " vira item de lista. */
  paragrafos: string[]
}

/** Canal único para dúvidas e pedidos de titulares (LGPD, art. 18 e 41). */
export const CONTATO_LEGAL = 'contato@bytecodegroup.com.br'

export function LegalPage({
  titulo,
  atualizadoEm,
  introducao,
  secoes,
}: {
  titulo: string
  atualizadoEm: string
  introducao: string
  secoes: SecaoLegal[]
}) {
  return (
    <div className="min-h-screen bg-[#0A0E27] text-gray-300">
      <div className="max-w-3xl mx-auto px-6 py-12">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-[#00D4FF] hover:underline mb-8"
        >
          <ArrowLeft size={14} />
          Voltar
        </Link>

        <h1 className="text-3xl font-bold text-white">{titulo}</h1>
        <p className="mt-2 text-xs text-gray-500">Última atualização: {atualizadoEm}</p>
        <p className="mt-6 text-sm leading-relaxed">{introducao}</p>

        <div className="mt-8 space-y-8">
          {secoes.map((s, i) => (
            <section key={s.titulo}>
              <h2 className="text-lg font-semibold text-white">
                {i + 1}. {s.titulo}
              </h2>
              <div className="mt-2 space-y-2 text-sm leading-relaxed">
                {agrupar(s.paragrafos).map((bloco, j) =>
                  Array.isArray(bloco) ? (
                    <ul key={j} className="list-disc pl-5 space-y-1">
                      {bloco.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p key={j}>{bloco}</p>
                  ),
                )}
              </div>
            </section>
          ))}
        </div>

        <p className="mt-12 text-xs text-gray-500 border-t border-white/10 pt-6">
          Dúvidas ou pedidos sobre seus dados: {CONTATO_LEGAL}
        </p>
      </div>
    </div>
  )
}

/** Junta itens "- ..." consecutivos numa lista. */
function agrupar(paragrafos: string[]): (string | string[])[] {
  const saida: (string | string[])[] = []
  for (const p of paragrafos) {
    if (p.startsWith('- ')) {
      const ultimo = saida[saida.length - 1]
      if (Array.isArray(ultimo)) ultimo.push(p.slice(2))
      else saida.push([p.slice(2)])
    } else {
      saida.push(p)
    }
  }
  return saida
}
