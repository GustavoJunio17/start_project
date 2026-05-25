'use client'

import { useState } from 'react'
import {
  Briefcase,
  Users,
  UserCheck,
  ClipboardList,
  MessageSquare,
  BarChart3,
  ChevronRight,
  CheckCircle2,
  Play,
  BookOpen,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface Step {
  title: string
  description: string
  visual: React.ReactNode
}

interface TutorialSection {
  id: string
  label: string
  icon: React.ReactNode
  color: string
  intro: string
  steps: Step[]
}

// ─── SVG Illustrations ────────────────────────────────────────────────────────

function VagasIllustration({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 400 220" className="w-full h-full">
      <rect width="400" height="220" rx="12" fill="#0D1235" />
      {/* Step 1: Form nova vaga */}
      {step === 0 && (
        <>
          <rect x="20" y="20" width="360" height="30" rx="6" fill="#1e2a5e" />
          <text x="36" y="40" fill="#00D4FF" fontSize="12" fontWeight="bold">Nova Vaga</text>
          <rect x="20" y="62" width="360" height="14" rx="4" fill="#111633" />
          <text x="28" y="73" fill="#6b7280" fontSize="9">Título da vaga</text>
          <rect x="20" y="84" width="360" height="14" rx="4" fill="#00D4FF22" />
          <text x="28" y="95" fill="#e2e8f0" fontSize="9">Desenvolvedor Full-Stack Sênior</text>
          <rect x="20" y="106" width="172" height="14" rx="4" fill="#111633" />
          <text x="28" y="117" fill="#6b7280" fontSize="9">Departamento</text>
          <rect x="208" y="106" width="172" height="14" rx="4" fill="#111633" />
          <text x="216" y="117" fill="#6b7280" fontSize="9">Tipo de contrato</text>
          <rect x="20" y="128" width="360" height="44" rx="4" fill="#111633" />
          <text x="28" y="143" fill="#6b7280" fontSize="9">Descrição da vaga...</text>
          <rect x="280" y="186" width="100" height="22" rx="6" fill="#00D4FF" />
          <text x="310" y="200" fill="#0A0E27" fontSize="10" fontWeight="bold">Criar Vaga</text>
          <circle cx="40" cy="200" r="8" fill="#00D4FF" />
          <text x="37" y="204" fill="#0A0E27" fontSize="9" fontWeight="bold">1</text>
        </>
      )}
      {/* Step 2: Gerenciar vaga publicada */}
      {step === 1 && (
        <>
          <rect x="20" y="20" width="360" height="50" rx="8" fill="#111633" stroke="#1e2a5e" strokeWidth="1" />
          <text x="36" y="40" fill="#e2e8f0" fontSize="11" fontWeight="bold">Dev Full-Stack Sênior</text>
          <rect x="36" y="50" width="50" height="12" rx="4" fill="#00D4FF22" />
          <text x="40" y="60" fill="#00D4FF" fontSize="8">Publicada</text>
          <rect x="310" y="28" width="55" height="22" rx="6" fill="#0066FF" />
          <text x="315" y="43" fill="white" fontSize="9">Candidatos</text>

          <text x="20" y="95" fill="#6b7280" fontSize="9">FUNIL DE SELEÇÃO</text>
          <rect x="20" y="104" width="80" height="60" rx="6" fill="#111633" stroke="#1e2a5e" strokeWidth="1" />
          <text x="34" y="122" fill="#00D4FF" fontSize="18" fontWeight="bold">24</text>
          <text x="28" y="136" fill="#6b7280" fontSize="8">Inscritos</text>
          <rect x="112" y="104" width="80" height="60" rx="6" fill="#111633" stroke="#1e2a5e" strokeWidth="1" />
          <text x="130" y="122" fill="#f59e0b" fontSize="18" fontWeight="bold">11</text>
          <text x="118" y="136" fill="#6b7280" fontSize="8">Em análise</text>
          <rect x="204" y="104" width="80" height="60" rx="6" fill="#111633" stroke="#1e2a5e" strokeWidth="1" />
          <text x="226" y="122" fill="#10b981" fontSize="18" fontWeight="bold">5</text>
          <text x="210" y="136" fill="#6b7280" fontSize="8">Entrevista</text>
          <rect x="296" y="104" width="84" height="60" rx="6" fill="#111633" stroke="#1e2a5e" strokeWidth="1" />
          <text x="322" y="122" fill="#8b5cf6" fontSize="18" fontWeight="bold">2</text>
          <text x="304" y="136" fill="#6b7280" fontSize="8">Aprovados</text>

          <text x="86" y="140" fill="#374151" fontSize="12">›</text>
          <text x="178" y="140" fill="#374151" fontSize="12">›</text>
          <text x="270" y="140" fill="#374151" fontSize="12">›</text>
        </>
      )}
      {/* Step 3: Encerrar/renovar */}
      {step === 2 && (
        <>
          <text x="20" y="42" fill="#e2e8f0" fontSize="13" fontWeight="bold">Gerenciar Vaga</text>
          <rect x="20" y="55" width="360" height="40" rx="8" fill="#111633" stroke="#1e2a5e" strokeWidth="1" />
          <text x="36" y="73" fill="#e2e8f0" fontSize="10">Dev Full-Stack Sênior</text>
          <rect x="36" y="80" width="50" height="10" rx="3" fill="#10b981" opacity="0.2" />
          <text x="40" y="88" fill="#10b981" fontSize="7">● Ativa</text>
          <rect x="290" y="62" width="70" height="22" rx="5" fill="#f59e0b22" stroke="#f59e0b44" strokeWidth="1" />
          <text x="301" y="77" fill="#f59e0b" fontSize="8">Renovar</text>
          <rect x="20" y="108" width="170" height="80" rx="8" fill="#111633" stroke="#1e2a5e" strokeWidth="1" />
          <text x="36" y="126" fill="#6b7280" fontSize="8">ENCERRAR VAGA</text>
          <text x="36" y="144" fill="#e2e8f0" fontSize="9">Contratado internamente</text>
          <text x="36" y="158" fill="#e2e8f0" fontSize="9">Vaga cancelada</text>
          <text x="36" y="172" fill="#e2e8f0" fontSize="9">Outro motivo</text>
          <rect x="210" y="108" width="170" height="80" rx="8" fill="#00D4FF11" stroke="#00D4FF33" strokeWidth="1" />
          <text x="226" y="126" fill="#6b7280" fontSize="8">RENOVAR VAGA</text>
          <text x="226" y="148" fill="#e2e8f0" fontSize="9">Escolha nova data limite</text>
          <rect x="226" y="158" width="130" height="18" rx="4" fill="#111633" />
          <text x="234" y="170" fill="#6b7280" fontSize="8">📅  Selecionar data</text>
        </>
      )}
    </svg>
  )
}

function CandidatosIllustration({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 400 220" className="w-full h-full">
      <rect width="400" height="220" rx="12" fill="#0D1235" />
      {step === 0 && (
        <>
          <text x="20" y="32" fill="#e2e8f0" fontSize="12" fontWeight="bold">Lista de Candidatos</text>
          <rect x="20" y="42" width="260" height="20" rx="5" fill="#111633" />
          <text x="30" y="56" fill="#6b7280" fontSize="9">🔍  Buscar candidato...</text>
          <rect x="294" y="42" width="86" height="20" rx="5" fill="#1e2a5e" />
          <text x="304" y="56" fill="#e2e8f0" fontSize="9">Filtros ▼</text>
          {[0,1,2,3].map((i) => (
            <g key={i}>
              <rect x="20" y={74 + i * 34} width="360" height="28" rx="6" fill="#111633" stroke="#1e2a5e" strokeWidth="1" />
              <circle cx="42" cy={74 + i * 34 + 14} r="10" fill="#1e2a5e" />
              <text x={60} y={74 + i * 34 + 9} fill="#e2e8f0" fontSize="9" fontWeight="500">{['Ana Paula Silva','Carlos Mendes','Fernanda Lima','Rafael Costa'][i]}</text>
              <text x={60} y={74 + i * 34 + 20} fill="#6b7280" fontSize="8">{['Dev Full-Stack Sênior','UX Designer Pleno','Analista de RH','Dev Backend Jr.'][i]}</text>
              <rect x={['260','246','268','258'][i] as unknown as number} y={74 + i * 34 + 7} width={['62','74','52','62'][i] as unknown as number} height="14" rx="4"
                fill={['#00D4FF22','#f59e0b22','#10b98122','#8b5cf622'][i]}
              />
              <text x={['264','250','272','262'][i] as unknown as number} y={74 + i * 34 + 17} fontSize="8"
                fill={['#00D4FF','#f59e0b','#10b981','#8b5cf6'][i]}
              >{['Inscrito','Em análise','Entrevista','Aprovado'][i]}</text>
            </g>
          ))}
        </>
      )}
      {step === 1 && (
        <>
          <text x="20" y="32" fill="#e2e8f0" fontSize="12" fontWeight="bold">Perfil do Candidato</text>
          <circle cx="50" cy="80" r="24" fill="#1e2a5e" />
          <text x="38" y="85" fill="#00D4FF" fontSize="16">AP</text>
          <text x="84" y="68" fill="#e2e8f0" fontSize="12" fontWeight="bold">Ana Paula Silva</text>
          <text x="84" y="82" fill="#6b7280" fontSize="9">ana.paula@email.com · (11) 98765-4321</text>
          <text x="84" y="94" fill="#00D4FF" fontSize="9">Dev Full-Stack Sênior</text>
          <line x1="20" y1="112" x2="380" y2="112" stroke="#1e2a5e" strokeWidth="1" />
          <text x="20" y="130" fill="#6b7280" fontSize="8">HISTÓRICO NO FUNIL</text>
          {[
            { label: 'Inscrito', date: '10/05', color: '#00D4FF' },
            { label: 'Análise', date: '12/05', color: '#f59e0b' },
            { label: 'Entrevista', date: '15/05', color: '#10b981' },
          ].map((s, i) => (
            <g key={i}>
              <circle cx={30 + i * 120} cy="158" r="8" fill={s.color + '33'} stroke={s.color} strokeWidth="1.5" />
              <text x={26 + i * 120} cy="162" y="162" fill={s.color} fontSize="8" fontWeight="bold">✓</text>
              <text x={22 + i * 120} y="176" fill="#e2e8f0" fontSize="8">{s.label}</text>
              <text x={22 + i * 120} y="186" fill="#6b7280" fontSize="7">{s.date}</text>
              {i < 2 && <line x1={38 + i * 120} y1="158" x2={142 + i * 120} y2="158" stroke="#1e2a5e" strokeWidth="1" strokeDasharray="4" />}
            </g>
          ))}
          <rect x="260" y="140" width="120" height="26" rx="6" fill="#00D4FF" />
          <text x="272" y="157" fill="#0A0E27" fontSize="10" fontWeight="bold">Mover no funil →</text>
        </>
      )}
      {step === 2 && (
        <>
          <text x="20" y="32" fill="#e2e8f0" fontSize="12" fontWeight="bold">Mover Etapa do Funil</text>
          {[
            { label: 'Inscrito', color: '#00D4FF', active: false },
            { label: 'Em análise', color: '#f59e0b', active: false },
            { label: 'Entrevista', color: '#10b981', active: true },
            { label: 'Aprovado', color: '#8b5cf6', active: false },
            { label: 'Reprovado', color: '#ef4444', active: false },
          ].map((s, i) => (
            <g key={i}>
              <rect x="20" y={50 + i * 30} width="360" height="24" rx="5"
                fill={s.active ? s.color + '22' : '#111633'}
                stroke={s.active ? s.color : '#1e2a5e'}
                strokeWidth={s.active ? 1.5 : 1}
              />
              <circle cx="40" cy={50 + i * 30 + 12} r="5" fill={s.color + '33'} stroke={s.color} strokeWidth="1" />
              <text x="54" y={50 + i * 30 + 16} fill={s.active ? s.color : '#e2e8f0'} fontSize="9" fontWeight={s.active ? 'bold' : 'normal'}>{s.label}</text>
              {s.active && <text x="350" y={50 + i * 30 + 16} fill={s.color} fontSize="10">✓</text>}
            </g>
          ))}
          <rect x="240" y="204" width="140" height="0" rx="6" fill="#00D4FF" />
        </>
      )}
    </svg>
  )
}

function ColaboradoresIllustration({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 400 220" className="w-full h-full">
      <rect width="400" height="220" rx="12" fill="#0D1235" />
      {step === 0 && (
        <>
          <text x="20" y="32" fill="#e2e8f0" fontSize="12" fontWeight="bold">Cadastrar Colaborador</text>
          <rect x="20" y="44" width="172" height="14" rx="4" fill="#111633" />
          <text x="28" y="55" fill="#6b7280" fontSize="9">Nome completo</text>
          <rect x="208" y="44" width="172" height="14" rx="4" fill="#00D4FF22" />
          <text x="216" y="55" fill="#e2e8f0" fontSize="9">João Pedro Santos</text>
          <rect x="20" y="66" width="172" height="14" rx="4" fill="#111633" />
          <text x="28" y="77" fill="#6b7280" fontSize="9">Email corporativo</text>
          <rect x="208" y="66" width="172" height="14" rx="4" fill="#00D4FF22" />
          <text x="216" y="77" fill="#e2e8f0" fontSize="9">joao@empresa.com</text>
          <rect x="20" y="88" width="172" height="14" rx="4" fill="#111633" />
          <text x="28" y="99" fill="#6b7280" fontSize="9">Cargo</text>
          <rect x="20" y="110" width="172" height="14" rx="4" fill="#111633" />
          <text x="28" y="121" fill="#6b7280" fontSize="9">Departamento</text>
          <rect x="208" y="88" width="172" height="14" rx="4" fill="#00D4FF22" />
          <text x="216" y="99" fill="#e2e8f0" fontSize="9">Analista de TI</text>
          <rect x="208" y="110" width="172" height="14" rx="4" fill="#00D4FF22" />
          <text x="216" y="121" fill="#e2e8f0" fontSize="9">Tecnologia</text>
          <rect x="20" y="132" width="172" height="14" rx="4" fill="#111633" />
          <text x="28" y="143" fill="#6b7280" fontSize="9">Data de admissão</text>
          <rect x="208" y="132" width="172" height="14" rx="4" fill="#00D4FF22" />
          <text x="216" y="143" fill="#e2e8f0" fontSize="9">15/05/2026</text>
          <rect x="280" y="162" width="100" height="22" rx="6" fill="#00D4FF" />
          <text x="293" y="177" fill="#0A0E27" fontSize="10" fontWeight="bold">Cadastrar</text>
        </>
      )}
      {step === 1 && (
        <>
          <text x="20" y="32" fill="#e2e8f0" fontSize="12" fontWeight="bold">Cargos e Departamentos</text>
          <rect x="20" y="44" width="172" height="150" rx="8" fill="#111633" stroke="#1e2a5e" strokeWidth="1" />
          <text x="36" y="62" fill="#6b7280" fontSize="9">DEPARTAMENTOS</text>
          {['Tecnologia','RH','Financeiro','Comercial','Marketing'].map((d, i) => (
            <g key={i}>
              <text x="36" y={82 + i * 22} fill="#e2e8f0" fontSize="9">{d}</text>
              <text x="170" y={82 + i * 22} fill="#6b7280" fontSize="8">{[8,4,3,6,2][i]} pessoas</text>
            </g>
          ))}
          <rect x="208" y="44" width="172" height="150" rx="8" fill="#111633" stroke="#1e2a5e" strokeWidth="1" />
          <text x="224" y="62" fill="#6b7280" fontSize="9">CARGOS</text>
          {['Analista Sr.','Dev Full-Stack','UX Designer','Tech Lead','Gerente'].map((c, i) => (
            <g key={i}>
              <text x="224" y={82 + i * 22} fill="#e2e8f0" fontSize="9">{c}</text>
              <text x="354" y={82 + i * 22} fill="#00D4FF" fontSize="7">editar</text>
            </g>
          ))}
          <rect x="268" y="202" width="112" height="0" rx="5" fill="#00D4FF" />
        </>
      )}
      {step === 2 && (
        <>
          <text x="20" y="32" fill="#e2e8f0" fontSize="12" fontWeight="bold">Equipe Atual</text>
          {[
            { name: 'Ana Lima', role: 'Tech Lead', dept: 'Tecnologia', status: 'Ativo' },
            { name: 'Carlos Souza', role: 'Dev Full-Stack', dept: 'Tecnologia', status: 'Ativo' },
            { name: 'Maria Oliveira', role: 'Analista RH', dept: 'RH', status: 'Ativo' },
            { name: 'Pedro Rocha', role: 'Gerente Comercial', dept: 'Comercial', status: 'Férias' },
          ].map((c, i) => (
            <g key={i}>
              <rect x="20" y={46 + i * 38} width="360" height="32" rx="6" fill="#111633" stroke="#1e2a5e" strokeWidth="1" />
              <circle cx="42" cy={46 + i * 38 + 16} r="10" fill="#1e2a5e" />
              <text x="36" y={46 + i * 38 + 20} fill="#00D4FF" fontSize="9">{c.name.split(' ').map(n => n[0]).join('').slice(0,2)}</text>
              <text x="60" y={46 + i * 38 + 12} fill="#e2e8f0" fontSize="9" fontWeight="500">{c.name}</text>
              <text x="60" y={46 + i * 38 + 24} fill="#6b7280" fontSize="8">{c.role} · {c.dept}</text>
              <rect x="310" y={46 + i * 38 + 8} width="55" height="14" rx="4"
                fill={c.status === 'Ativo' ? '#10b98122' : '#f59e0b22'}
              />
              <text x="316" y={46 + i * 38 + 18} fill={c.status === 'Ativo' ? '#10b981' : '#f59e0b'} fontSize="8">{c.status}</text>
            </g>
          ))}
        </>
      )}
    </svg>
  )
}

function TestesIllustration({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 400 220" className="w-full h-full">
      <rect width="400" height="220" rx="12" fill="#0D1235" />
      {step === 0 && (
        <>
          <text x="20" y="32" fill="#e2e8f0" fontSize="12" fontWeight="bold">Criar Template de Teste</text>
          <rect x="20" y="44" width="360" height="14" rx="4" fill="#00D4FF22" stroke="#00D4FF33" strokeWidth="1" />
          <text x="28" y="55" fill="#e2e8f0" fontSize="9">Teste DISC — Desenvolvedor</text>
          {[0,1,2].map(i => (
            <g key={i}>
              <rect x="20" y={68 + i * 46} width="360" height="38" rx="6" fill="#111633" stroke="#1e2a5e" strokeWidth="1" />
              <text x="30" y={85 + i * 46} fill="#6b7280" fontSize="8">Q{i+1}.</text>
              <text x="46" y={85 + i * 46} fill="#e2e8f0" fontSize="9">{['Prefere trabalhar em equipe ou individualmente?','Como reage a prazos apertados?','Qual sua abordagem para resolver conflitos?'][i]}</text>
              <rect x="30" y={91 + i * 46} width="60" height="10" rx="3" fill="#0066FF22" />
              <text x="34" y={99 + i * 46} fill="#0066FF" fontSize="7">Múltipla escolha</text>
              <text x="340" y={85 + i * 46} fill="#6b7280" fontSize="8">✎</text>
            </g>
          ))}
        </>
      )}
      {step === 1 && (
        <>
          <text x="20" y="32" fill="#e2e8f0" fontSize="12" fontWeight="bold">Enviar Teste para Candidato</text>
          <rect x="20" y="44" width="360" height="50" rx="8" fill="#111633" stroke="#1e2a5e" strokeWidth="1" />
          <text x="36" y="62" fill="#e2e8f0" fontSize="10" fontWeight="500">Selecionar candidato</text>
          <circle cx="40" cy="79" r="8" fill="#1e2a5e" />
          <text x="36" y="83" fill="#00D4FF" fontSize="8">AP</text>
          <text x="56" y="77" fill="#e2e8f0" fontSize="9">Ana Paula Silva</text>
          <text x="56" y="87" fill="#6b7280" fontSize="8">Dev Full-Stack Sênior</text>
          <text x="300" y="77" fill="#00D4FF" fontSize="9">✓ Selecionada</text>

          <rect x="20" y="106" width="360" height="50" rx="8" fill="#111633" stroke="#1e2a5e" strokeWidth="1" />
          <text x="36" y="124" fill="#e2e8f0" fontSize="10" fontWeight="500">Selecionar template</text>
          <rect x="36" y="130" width="160" height="18" rx="4" fill="#00D4FF11" stroke="#00D4FF44" strokeWidth="1" />
          <text x="44" y="142" fill="#00D4FF" fontSize="9">Teste DISC — Desenvolvedor</text>
          <text x="210" y="142" fill="#6b7280" fontSize="8">12 questões</text>

          <rect x="20" y="168" width="172" height="36" rx="8" fill="#111633" stroke="#1e2a5e" strokeWidth="1" />
          <text x="36" y="184" fill="#6b7280" fontSize="8">Prazo de resposta</text>
          <text x="36" y="196" fill="#e2e8f0" fontSize="9">📅  3 dias</text>
          <rect x="240" y="168" width="140" height="36" rx="8" fill="#00D4FF" />
          <text x="264" y="190" fill="#0A0E27" fontSize="10" fontWeight="bold">Enviar Teste →</text>
        </>
      )}
      {step === 2 && (
        <>
          <text x="20" y="32" fill="#e2e8f0" fontSize="12" fontWeight="bold">Resultado do Teste DISC</text>
          <text x="20" y="50" fill="#6b7280" fontSize="9">Ana Paula Silva · Concluído em 16/05/2026</text>
          {[
            { label: 'Dominância', value: 72, color: '#ef4444' },
            { label: 'Influência', value: 45, color: '#f59e0b' },
            { label: 'Estabilidade', value: 60, color: '#10b981' },
            { label: 'Conformidade', value: 38, color: '#3b82f6' },
          ].map((d, i) => (
            <g key={i}>
              <text x="20" y={75 + i * 34} fill="#e2e8f0" fontSize="9">{d.label}</text>
              <rect x="100" y={62 + i * 34} width="240" height="12" rx="4" fill="#1e2a5e" />
              <rect x="100" y={62 + i * 34} width={240 * d.value / 100} height="12" rx="4" fill={d.color} opacity="0.8" />
              <text x="348" y={74 + i * 34} fill={d.color} fontSize="9" fontWeight="bold">{d.value}%</text>
            </g>
          ))}
          <rect x="20" y="204" width="360" height="0" rx="6" fill="#111633" stroke="#1e2a5e" strokeWidth="1" />
        </>
      )}
    </svg>
  )
}

function FeedbacksIllustration({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 400 220" className="w-full h-full">
      <rect width="400" height="220" rx="12" fill="#0D1235" />
      {step === 0 && (
        <>
          <text x="20" y="32" fill="#e2e8f0" fontSize="12" fontWeight="bold">Dar Feedback</text>
          <text x="20" y="50" fill="#6b7280" fontSize="9">Selecionar destinatário</text>
          {[
            { label: 'Candidato', active: true },
            { label: 'Colaborador', active: false },
          ].map((t, i) => (
            <rect key={i} x={20 + i * 100} y="56" width="88" height="22" rx="6"
              fill={t.active ? '#00D4FF22' : '#111633'}
              stroke={t.active ? '#00D4FF' : '#1e2a5e'}
              strokeWidth="1"
            />
          ))}
          <text x="44" y="71" fill="#00D4FF" fontSize="9">Candidato</text>
          <text x="140" y="71" fill="#6b7280" fontSize="9">Colaborador</text>
          <text x="20" y="100" fill="#6b7280" fontSize="9">Sobre Ana Paula Silva</text>
          <rect x="20" y="108" width="360" height="14" rx="4" fill="#111633" />
          <text x="28" y="119" fill="#6b7280" fontSize="9">Tipo de feedback</text>
          <rect x="20" y="108" width="172" height="14" rx="4" fill="#00D4FF22" />
          <text x="28" y="119" fill="#e2e8f0" fontSize="9">Avaliação técnica</text>
          <rect x="20" y="130" width="360" height="50" rx="6" fill="#111633" />
          <text x="28" y="148" fill="#6b7280" fontSize="9">Comentários...</text>
          <text x="28" y="164" fill="#e2e8f0" fontSize="9">Ótima candidata, demonstrou domínio em React</text>
          <text x="28" y="175" fill="#e2e8f0" fontSize="9">e Node.js. Recomendamos aprovação.</text>
          <rect x="280" y="192" width="100" height="20" rx="5" fill="#00D4FF" />
          <text x="298" y="206" fill="#0A0E27" fontSize="9" fontWeight="bold">Enviar</text>
        </>
      )}
      {step === 1 && (
        <>
          <text x="20" y="32" fill="#e2e8f0" fontSize="12" fontWeight="bold">Histórico de Feedbacks</text>
          {[
            { from: 'Você', to: 'Ana P.', type: 'Avaliação técnica', date: '15/05', cor: '#00D4FF' },
            { from: 'Você', to: 'Carlos M.', type: 'Desempenho', date: '12/05', cor: '#10b981' },
            { from: 'Você', to: 'João S.', type: 'Comportamental', date: '10/05', cor: '#8b5cf6' },
          ].map((f, i) => (
            <g key={i}>
              <rect x="20" y={46 + i * 54} width="360" height="46" rx="8" fill="#111633" stroke="#1e2a5e" strokeWidth="1" />
              <rect x="20" y={46 + i * 54} width="4" height="46" rx="2" fill={f.cor} />
              <text x="34" y={66 + i * 54} fill="#e2e8f0" fontSize="9" fontWeight="500">{f.type} → {f.to}</text>
              <text x="34" y={80 + i * 54} fill="#6b7280" fontSize="8">Enviado por {f.from} em {f.date}</text>
              <rect x="300" y={58 + i * 54} width="65" height="16" rx="4" fill={f.cor + '22'} />
              <text x="308" y={69 + i * 54} fill={f.cor} fontSize="8">Visualizado</text>
            </g>
          ))}
        </>
      )}
    </svg>
  )
}

function RelatoriosIllustration({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 400 220" className="w-full h-full">
      <rect width="400" height="220" rx="12" fill="#0D1235" />
      {step === 0 && (
        <>
          <text x="20" y="32" fill="#e2e8f0" fontSize="12" fontWeight="bold">Painel de Métricas</text>
          {[
            { label: 'Vagas ativas', value: '12', color: '#00D4FF', x: 20 },
            { label: 'Candidatos', value: '148', color: '#10b981', x: 112 },
            { label: 'Contratados', value: '7', color: '#8b5cf6', x: 204 },
            { label: 'Testes enviados', value: '34', color: '#f59e0b', x: 296 },
          ].map((m) => (
            <g key={m.label}>
              <rect x={m.x} y="44" width="80" height="54" rx="8" fill="#111633" stroke="#1e2a5e" strokeWidth="1" />
              <text x={m.x + 12} y="68" fill={m.color} fontSize="20" fontWeight="bold">{m.value}</text>
              <text x={m.x + 8} y="84" fill="#6b7280" fontSize="7">{m.label}</text>
            </g>
          ))}
          <text x="20" y="120" fill="#6b7280" fontSize="9">CANDIDATOS POR ETAPA (últ. 30 dias)</text>
          {[
            { label: 'Inscritos', val: 0.9, color: '#00D4FF' },
            { label: 'Análise', val: 0.55, color: '#f59e0b' },
            { label: 'Entrevista', val: 0.3, color: '#10b981' },
            { label: 'Aprovados', val: 0.15, color: '#8b5cf6' },
          ].map((b, i) => (
            <g key={i}>
              <rect x={20 + i * 88} y={210 - b.val * 70} width="70" height={b.val * 70} rx="4" fill={b.color} opacity="0.7" />
              <text x={20 + i * 88 + 8} y="208" fill="#6b7280" fontSize="7">{b.label}</text>
            </g>
          ))}
        </>
      )}
      {step === 1 && (
        <>
          <text x="20" y="32" fill="#e2e8f0" fontSize="12" fontWeight="bold">Relatório de Candidatos</text>
          <rect x="20" y="44" width="90" height="20" rx="5" fill="#111633" />
          <text x="28" y="57" fill="#6b7280" fontSize="9">Período ▼</text>
          <rect x="120" y="44" width="90" height="20" rx="5" fill="#111633" />
          <text x="128" y="57" fill="#6b7280" fontSize="9">Vaga ▼</text>
          <rect x="296" y="44" width="84" height="20" rx="5" fill="#0066FF22" stroke="#0066FF44" strokeWidth="1" />
          <text x="306" y="57" fill="#0066FF" fontSize="9">↓ Exportar</text>
          <rect x="20" y="74" width="360" height="16" rx="3" fill="#1e2a5e" />
          <text x="28" y="85" fill="#6b7280" fontSize="8">Nome</text>
          <text x="138" y="85" fill="#6b7280" fontSize="8">Vaga</text>
          <text x="248" y="85" fill="#6b7280" fontSize="8">Etapa</text>
          <text x="324" y="85" fill="#6b7280" fontSize="8">Data</text>
          {[
            { name: 'Ana P.', vaga: 'Dev Sênior', etapa: 'Entrevista', date: '15/05' },
            { name: 'Carlos M.', vaga: 'UX Designer', etapa: 'Inscrito', date: '14/05' },
            { name: 'Fer. Lima', vaga: 'Analista RH', etapa: 'Aprovado', date: '12/05' },
            { name: 'Rafael C.', vaga: 'Dev Backend', etapa: 'Análise', date: '11/05' },
          ].map((r, i) => (
            <g key={i}>
              <rect x="20" y={96 + i * 26} width="360" height="20" rx="3" fill={i % 2 === 0 ? '#111633' : 'transparent'} />
              <text x="28" y={110 + i * 26} fill="#e2e8f0" fontSize="9">{r.name}</text>
              <text x="138" y={110 + i * 26} fill="#e2e8f0" fontSize="9">{r.vaga}</text>
              <text x="248" y={110 + i * 26} fill="#00D4FF" fontSize="9">{r.etapa}</text>
              <text x="324" y={110 + i * 26} fill="#6b7280" fontSize="9">{r.date}</text>
            </g>
          ))}
        </>
      )}
    </svg>
  )
}

// ─── Tutorial Data ─────────────────────────────────────────────────────────────

const SECTIONS: TutorialSection[] = [
  {
    id: 'vagas',
    label: 'Vagas',
    icon: <Briefcase className="w-5 h-5" />,
    color: '#00D4FF',
    intro: 'Aprenda a criar, publicar e gerenciar vagas de emprego na plataforma.',
    steps: [
      {
        title: 'Criar uma nova vaga',
        description: 'Acesse "Vagas" no menu lateral e clique em "Nova Vaga". Preencha o título, departamento, tipo de contrato e uma descrição detalhada da oportunidade. Quanto mais completa a descrição, melhor a triagem de candidatos.',
        visual: <VagasIllustration step={0} />,
      },
      {
        title: 'Acompanhar candidatos no funil',
        description: 'Após publicar, você verá os candidatos distribuídos no funil de seleção: Inscritos → Em análise → Entrevista → Aprovados. Clique em "Candidatos" na vaga para movê-los entre etapas.',
        visual: <VagasIllustration step={1} />,
      },
      {
        title: 'Encerrar ou renovar a vaga',
        description: 'Quando a vaga for preenchida, acesse a página da vaga e clique em "Encerrar". Caso precise manter a vaga ativa por mais tempo, use "Renovar" para escolher uma nova data limite.',
        visual: <VagasIllustration step={2} />,
      },
    ],
  },
  {
    id: 'candidatos',
    label: 'Candidatos',
    icon: <Users className="w-5 h-5" />,
    color: '#10b981',
    intro: 'Gerencie os candidatos inscritos nas suas vagas e avance-os pelo processo seletivo.',
    steps: [
      {
        title: 'Visualizar candidatos inscritos',
        description: 'Na seção "Candidatos" você vê todos que se inscreveram nas suas vagas. Use o campo de busca para encontrar por nome, e os filtros para segmentar por vaga, etapa ou data de inscrição.',
        visual: <CandidatosIllustration step={0} />,
      },
      {
        title: 'Ver perfil completo',
        description: 'Clique em um candidato para ver seu perfil detalhado: dados pessoais, histórico de movimentação no funil, resultados de testes enviados e feedbacks registrados.',
        visual: <CandidatosIllustration step={1} />,
      },
      {
        title: 'Mover no funil de seleção',
        description: 'No perfil do candidato, clique em "Mover no funil" e selecione a nova etapa. O candidato receberá uma notificação automática e o histórico ficará registrado.',
        visual: <CandidatosIllustration step={2} />,
      },
    ],
  },
  {
    id: 'colaboradores',
    label: 'Colaboradores',
    icon: <UserCheck className="w-5 h-5" />,
    color: '#8b5cf6',
    intro: 'Cadastre e gerencie os colaboradores ativos da sua empresa.',
    steps: [
      {
        title: 'Cadastrar novo colaborador',
        description: 'Acesse "Colaboradores" e clique em "+ Novo Colaborador". Informe nome, e-mail, cargo, departamento e data de admissão. O colaborador receberá um convite por e-mail para criar sua senha.',
        visual: <ColaboradoresIllustration step={0} />,
      },
      {
        title: 'Gerenciar cargos e departamentos',
        description: 'Em "Cargos e Departamentos" (menu lateral) você pode criar, editar e organizar os cargos e departamentos da empresa. Isso facilita a triagem de candidatos e a organização do time.',
        visual: <ColaboradoresIllustration step={1} />,
      },
      {
        title: 'Visualizar equipe ativa',
        description: 'A lista de colaboradores mostra nome, cargo, departamento e status (ativo, férias, afastado). Clique em qualquer colaborador para editar informações ou registrar feedbacks.',
        visual: <ColaboradoresIllustration step={2} />,
      },
    ],
  },
  {
    id: 'testes',
    label: 'Testes',
    icon: <ClipboardList className="w-5 h-5" />,
    color: '#f59e0b',
    intro: 'Crie templates de testes e envie para candidatos ou colaboradores avaliarem competências.',
    steps: [
      {
        title: 'Criar template de teste',
        description: 'Acesse "Testes" e clique em "Novo Template". Dê um nome ao teste, adicione questões (múltipla escolha ou dissertativa) e defina as opções de resposta. Templates podem ser reutilizados em diferentes processos.',
        visual: <TestesIllustration step={0} />,
      },
      {
        title: 'Enviar teste para candidato',
        description: 'No perfil de um candidato (ou na seção Testes), selecione o candidato, escolha o template desejado e defina um prazo de resposta. O candidato receberá o link por e-mail.',
        visual: <TestesIllustration step={1} />,
      },
      {
        title: 'Analisar resultados',
        description: 'Após o candidato responder, os resultados ficam disponíveis no perfil dele. Para testes DISC, você verá o gráfico de perfil comportamental com as dimensões D, I, S e C.',
        visual: <TestesIllustration step={2} />,
      },
    ],
  },
  {
    id: 'feedbacks',
    label: 'Feedbacks',
    icon: <MessageSquare className="w-5 h-5" />,
    color: '#ec4899',
    intro: 'Registre e acompanhe feedbacks para candidatos e colaboradores.',
    steps: [
      {
        title: 'Registrar feedback',
        description: 'Acesse "Feedbacks" e clique em "+ Novo Feedback". Selecione se é para um candidato ou colaborador, escolha o tipo (técnico, comportamental, desempenho) e escreva os comentários detalhados.',
        visual: <FeedbacksIllustration step={0} />,
      },
      {
        title: 'Acompanhar histórico',
        description: 'Na seção de feedbacks você visualiza todos os registros por data. Cada feedback indica quem enviou, para quem foi destinado, o tipo e se já foi visualizado pelo receptor.',
        visual: <FeedbacksIllustration step={1} />,
      },
    ],
  },
  {
    id: 'relatorios',
    label: 'Relatórios',
    icon: <BarChart3 className="w-5 h-5" />,
    color: '#06b6d4',
    intro: 'Analise métricas do seu processo seletivo e exporte dados em formato tabular.',
    steps: [
      {
        title: 'Painel de métricas',
        description: 'O painel de relatórios mostra em tempo real: vagas ativas, total de candidatos, contratações realizadas e testes enviados. Os gráficos mostram a distribuição de candidatos por etapa do funil.',
        visual: <RelatoriosIllustration step={0} />,
      },
      {
        title: 'Exportar relatório de candidatos',
        description: 'Filtre por período e vaga específica, depois clique em "Exportar" para baixar uma planilha com nome, etapa atual e data de movimentação de cada candidato. Útil para relatórios gerenciais.',
        visual: <RelatoriosIllustration step={1} />,
      },
    ],
  },
]

// ─── Page Component ────────────────────────────────────────────────────────────

export default function TutorialPage() {
  const [activeSection, setActiveSection] = useState(SECTIONS[0].id)
  const [activeStep, setActiveStep] = useState(0)

  const section = SECTIONS.find((s) => s.id === activeSection)!

  function handleSelectSection(id: string) {
    setActiveSection(id)
    setActiveStep(0)
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00D4FF]/20 to-[#0066FF]/20 border border-[#00D4FF]/30 flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-[#00D4FF]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Tutorial</h1>
            <p className="text-sm text-gray-400">Aprenda a usar todos os recursos da plataforma</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Section nav */}
        <div className="lg:col-span-1">
          <div className="bg-[#111633] border border-[#1e2a5e] rounded-2xl p-3 space-y-1">
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold px-2 pb-2">Módulos</p>
            {SECTIONS.map((s) => {
              const isActive = s.id === activeSection
              const completedSteps = isActive ? activeStep : 0
              return (
                <button
                  key={s.id}
                  onClick={() => handleSelectSection(s.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all text-left',
                    isActive
                      ? 'text-white'
                      : 'text-gray-400 hover:text-white hover:bg-[#1e2a5e]/50',
                  )}
                  style={isActive ? { background: s.color + '18', border: `1px solid ${s.color}40` } : {}}
                >
                  <span style={{ color: isActive ? s.color : undefined }}>{s.icon}</span>
                  <span className="flex-1 font-medium">{s.label}</span>
                  {isActive && completedSteps > 0 && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ background: s.color + '22', color: s.color }}>
                      {completedSteps}/{s.steps.length}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Main content */}
        <div className="lg:col-span-3 space-y-6">
          {/* Section header */}
          <div className="bg-[#111633] border border-[#1e2a5e] rounded-2xl p-5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: section.color + '18', border: `1px solid ${section.color}40` }}>
                <span style={{ color: section.color }}>{section.icon}</span>
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">{section.label}</h2>
                <p className="text-sm text-gray-400 mt-1">{section.intro}</p>
              </div>
            </div>

            {/* Step indicators */}
            <div className="flex items-center gap-2 mt-5">
              {section.steps.map((step, i) => (
                <button
                  key={i}
                  onClick={() => setActiveStep(i)}
                  className="flex items-center gap-2 group"
                >
                  <div
                    className={cn(
                      'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all border',
                      i === activeStep
                        ? 'text-[#0A0E27] border-transparent'
                        : i < activeStep
                          ? 'border-transparent text-white'
                          : 'border-[#1e2a5e] text-gray-500 group-hover:border-gray-500',
                    )}
                    style={
                      i === activeStep
                        ? { background: section.color }
                        : i < activeStep
                          ? { background: section.color + '44' }
                          : {}
                    }
                  >
                    {i < activeStep ? <CheckCircle2 className="w-4 h-4" style={{ color: section.color }} /> : i + 1}
                  </div>
                  {i < section.steps.length - 1 && (
                    <div
                      className="w-8 h-px"
                      style={{ background: i < activeStep ? section.color + '66' : '#1e2a5e' }}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Step content */}
          <div className="bg-[#111633] border border-[#1e2a5e] rounded-2xl overflow-hidden">
            {/* Illustration */}
            <div className="aspect-video bg-[#0D1235] p-4">
              {section.steps[activeStep].visual}
            </div>

            {/* Description */}
            <div className="p-6">
              <div className="flex items-start gap-3">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5"
                  style={{ background: section.color, color: '#0A0E27' }}
                >
                  {activeStep + 1}
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white mb-2">
                    {section.steps[activeStep].title}
                  </h3>
                  <p className="text-sm text-gray-400 leading-relaxed">
                    {section.steps[activeStep].description}
                  </p>
                </div>
              </div>

              {/* Navigation */}
              <div className="flex items-center justify-between mt-6 pt-5 border-t border-[#1e2a5e]">
                <button
                  onClick={() => setActiveStep((p) => Math.max(0, p - 1))}
                  disabled={activeStep === 0}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-[#1e2a5e] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4 rotate-180" />
                  Anterior
                </button>

                <span className="text-xs text-gray-600">
                  {activeStep + 1} de {section.steps.length}
                </span>

                {activeStep < section.steps.length - 1 ? (
                  <button
                    onClick={() => setActiveStep((p) => p + 1)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-[#0A0E27] transition-colors"
                    style={{ background: section.color }}
                  >
                    Próximo
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" style={{ color: section.color }} />
                    <span className="text-sm font-medium" style={{ color: section.color }}>
                      Módulo concluído
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick nav between sections */}
          {activeStep === section.steps.length - 1 && (
            <div className="bg-[#111633] border border-[#1e2a5e] rounded-2xl p-4">
              <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">Próximos módulos</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {SECTIONS.filter((s) => s.id !== activeSection).map((s) => (
                  <button
                    key={s.id}
                    onClick={() => handleSelectSection(s.id)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-gray-400 hover:text-white transition-colors text-left"
                    style={{ background: s.color + '10', border: `1px solid ${s.color}25` }}
                  >
                    <span style={{ color: s.color }}>{s.icon}</span>
                    <span>{s.label}</span>
                    <Play className="w-3 h-3 ml-auto" style={{ color: s.color }} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
