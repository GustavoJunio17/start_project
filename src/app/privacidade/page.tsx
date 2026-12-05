import type { Metadata } from 'next'
import { CONTATO_LEGAL, LegalPage, type SecaoLegal } from '@/components/legal/LegalPage'

export const metadata: Metadata = {
  title: 'Política de Privacidade — Start Pro',
}

const SECOES: SecaoLegal[] = [
  {
    titulo: 'Quem trata os seus dados',
    paragrafos: [
      'O Start Pro é uma plataforma de recrutamento, treinamento e desenvolvimento de pessoas, desenvolvida e operada pela Byte Code Group.',
      'Os papéis variam conforme o dado. Para os dados da sua conta na plataforma (cadastro e acesso), a Byte Code Group é a controladora. Para os dados de candidatos e colaboradores inseridos ou recebidos por uma empresa que usa o Start Pro (vagas, candidaturas, testes, feedbacks), a empresa é a controladora e a Byte Code Group atua como operadora, seguindo as instruções dela.',
      `Se você é candidato ou colaborador, a empresa que abriu a vaga ou o contratou é quem decide como seus dados são usados. Você pode falar com ela diretamente ou pelo canal ${CONTATO_LEGAL}, e encaminhamos o pedido.`,
    ],
  },
  {
    titulo: 'Quais dados coletamos',
    paragrafos: [
      '- Conta: nome, e-mail, senha (guardada apenas em forma de hash), CPF, telefone, data de nascimento e perfil de acesso.',
      '- Candidatura: dados do perfil profissional, currículo, foto, documento, endereço, WhatsApp, vaga escolhida, status do processo e anotações e feedbacks registrados pela empresa.',
      '- Testes comportamentais (como o DISC): suas respostas e o resultado calculado, inclusive a compatibilidade com o perfil da vaga.',
      '- Colaboradores: dados cadastrais, resultados de testes, feedbacks, planos de desenvolvimento e agendamentos registrados pela empresa.',
      '- Dados técnicos: data do último acesso, cookie de sessão e endereço IP, usado para limitar tentativas de acesso e proteger as contas.',
      'Não coletamos dados com finalidade publicitária.',
    ],
  },
  {
    titulo: 'Para que usamos e em que base legal',
    paragrafos: [
      '- Criar e manter a sua conta e permitir o acesso: execução de contrato e de procedimentos preliminares (LGPD, art. 7º, V).',
      '- Conduzir processos seletivos e a gestão de pessoas da empresa: execução de contrato e procedimentos preliminares, legítimo interesse da empresa e, quando exigido, o seu consentimento (art. 7º, I, V e IX).',
      '- Manter seus dados no banco de talentos de uma empresa depois do processo: consentimento, que você pode retirar a qualquer momento.',
      '- Segurança, prevenção a fraude e cumprimento de obrigações legais: legítimo interesse e cumprimento de obrigação legal (art. 7º, II e IX).',
      'A empresa que utiliza o Start Pro é responsável por definir e informar a base legal dos dados dos candidatos e colaboradores dela.',
    ],
  },
  {
    titulo: 'Testes comportamentais e análises automatizadas',
    paragrafos: [
      'Os testes (como o DISC) e a compatibilidade calculada com o perfil de uma vaga são ferramentas de apoio. Eles não são diagnóstico psicológico nem substituem a avaliação de pessoas.',
      'Você tem direito de pedir a revisão de decisões tomadas unicamente com base em tratamento automatizado que afetem seus interesses (LGPD, art. 20). Use o canal de contato indicado abaixo.',
    ],
  },
  {
    titulo: 'Com quem compartilhamos',
    paragrafos: [
      '- A empresa que publicou a vaga ou que gerencia o colaborador, e os gestores autorizados por ela.',
      '- Provedores de infraestrutura e hospedagem, e de envio de e-mail, que tratam dados em nosso nome para fazer a plataforma funcionar.',
      '- Um provedor de inteligência artificial (Google), usado nas análises de relatórios, que podem processar dados da empresa.',
      'Alguns desses provedores podem tratar dados fora do Brasil. Nesses casos, adotamos as garantias previstas na LGPD (art. 33). Não vendemos seus dados.',
    ],
  },
  {
    titulo: 'Por quanto tempo guardamos',
    paragrafos: [
      'Guardamos os dados pelo tempo necessário às finalidades acima: enquanto a conta estiver ativa, durante o processo seletivo e o vínculo, e, no banco de talentos, pelo período definido pela empresa ou até você pedir a exclusão. Depois disso, eliminamos ou anonimizamos os dados, salvo quando a lei exigir a guarda.',
    ],
  },
  {
    titulo: 'Seus direitos',
    paragrafos: [
      'Pela LGPD (art. 18), você pode pedir:',
      '- confirmação de que tratamos seus dados e acesso a eles;',
      '- correção de dados incompletos, inexatos ou desatualizados;',
      '- anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desacordo com a lei;',
      '- portabilidade dos dados;',
      '- eliminação dos dados tratados com base no seu consentimento;',
      '- informação sobre com quem compartilhamos seus dados;',
      '- informação sobre a possibilidade de não consentir e suas consequências, e revogação do consentimento.',
      `Envie o pedido para ${CONTATO_LEGAL}. Podemos pedir informações para confirmar sua identidade. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).`,
    ],
  },
  {
    titulo: 'Como protegemos os dados',
    paragrafos: [
      'Usamos senhas armazenadas com hash, cookies de sessão com proteção contra acesso por scripts, controle de acesso por perfil, conexão criptografada e limite de tentativas de login. Nenhum sistema é totalmente imune a falhas: se ocorrer um incidente que possa causar risco relevante a você, comunicaremos você e a ANPD nos termos da lei (art. 48).',
    ],
  },
  {
    titulo: 'Cookies',
    paragrafos: [
      'Usamos apenas o cookie de sessão necessário para manter você conectado. Não usamos cookies de publicidade nem de rastreamento. Se isso mudar, atualizaremos esta política e pediremos seu consentimento quando necessário.',
    ],
  },
  {
    titulo: 'Menores de idade',
    paragrafos: [
      'O Start Pro é voltado a processos seletivos e gestão de pessoas e não é destinado a menores de 18 anos. Se você acredita que um menor se cadastrou, fale conosco para eliminarmos os dados.',
    ],
  },
  {
    titulo: 'Contato e alterações',
    paragrafos: [
      `Para exercer seus direitos ou tirar dúvidas, inclusive com o nosso encarregado de proteção de dados, escreva para ${CONTATO_LEGAL}.`,
      'Podemos atualizar esta política. A data da última atualização aparece no topo da página, e mudanças relevantes serão comunicadas na plataforma.',
    ],
  },
]

export default function PaginaPrivacidade() {
  return (
    <LegalPage
      titulo="Política de Privacidade"
      atualizadoEm="5 de dezembro de 2026"
      introducao="Esta política explica quais dados pessoais o Start Pro trata, para que, com quem compartilhamos e como você exerce seus direitos, de acordo com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018, a LGPD)."
      secoes={SECOES}
    />
  )
}
