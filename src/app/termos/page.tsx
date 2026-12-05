import type { Metadata } from 'next'
import { CONTATO_LEGAL, LegalPage, type SecaoLegal } from '@/components/legal/LegalPage'

export const metadata: Metadata = {
  title: 'Termos de Uso — Start Pro',
}

const SECOES: SecaoLegal[] = [
  {
    titulo: 'O serviço',
    paragrafos: [
      'O Start Pro é uma plataforma da Byte Code Group para recrutamento, treinamento e desenvolvimento de pessoas. Ela permite que empresas publiquem vagas, recebam e avaliem candidaturas, apliquem testes comportamentais e acompanhem colaboradores, e que candidatos se inscrevam e acompanhem seus processos.',
      'Ao criar uma conta ou usar a plataforma, você declara que leu e concorda com estes Termos e com a Política de Privacidade.',
    ],
  },
  {
    titulo: 'Cadastro e conta',
    paragrafos: [
      'Você deve informar dados verdadeiros e atualizados e manter sua senha em sigilo. Toda atividade feita com suas credenciais é considerada sua; avise-nos se suspeitar de uso não autorizado.',
      'Cada pessoa deve ter uma conta própria. É proibido compartilhar o acesso.',
    ],
  },
  {
    titulo: 'Tipos de usuário e responsabilidades',
    paragrafos: [
      '- Candidatos: devem fornecer informações verdadeiras e podem pedir a atualização ou a exclusão dos seus dados.',
      '- Empresas e gestores: são responsáveis pelas vagas que publicam, pelos dados de candidatos e colaboradores que inserem ou recebem e pela base legal desse tratamento. Devem conduzir seus processos sem discriminação por origem, raça, gênero, idade, deficiência, religião ou qualquer outro critério ilegal.',
      '- Administradores da plataforma: acessam os dados apenas para operar, dar suporte e proteger o serviço.',
    ],
  },
  {
    titulo: 'Uso adequado',
    paragrafos: [
      'Não é permitido usar o Start Pro para atividades ilegais, enviar conteúdo ofensivo ou falso, acessar dados de outras pessoas ou empresas sem autorização, tentar burlar a segurança ou sobrecarregar o sistema, nem copiar ou revender a plataforma.',
      'Podemos suspender ou encerrar contas que descumpram estas regras.',
    ],
  },
  {
    titulo: 'Testes e análises',
    paragrafos: [
      'Os testes comportamentais e as análises automatizadas, inclusive as geradas por inteligência artificial, são apoio à decisão. Não constituem diagnóstico psicológico nem garantem desempenho profissional, e a decisão final cabe sempre às pessoas da empresa.',
    ],
  },
  {
    titulo: 'Propriedade intelectual',
    paragrafos: [
      'A plataforma, a marca e o código do Start Pro pertencem à Byte Code Group. Os dados e os conteúdos que você insere continuam sendo seus (ou da empresa que os controla); você nos autoriza a tratá-los para prestar o serviço.',
    ],
  },
  {
    titulo: 'Disponibilidade e limitação de responsabilidade',
    paragrafos: [
      'Trabalhamos para manter o serviço disponível, mas ele pode ficar indisponível por manutenção ou por falhas fora do nosso controle. Na extensão permitida em lei, não respondemos por decisões de contratação tomadas pelas empresas nem por prejuízos indiretos decorrentes do uso da plataforma.',
    ],
  },
  {
    titulo: 'Privacidade e dados pessoais',
    paragrafos: [
      'O tratamento de dados pessoais segue a Política de Privacidade, disponível em /privacidade.',
    ],
  },
  {
    titulo: 'Alterações, encerramento e lei aplicável',
    paragrafos: [
      'Podemos atualizar estes Termos; a data da última atualização fica no topo da página e mudanças relevantes serão comunicadas. Você pode encerrar sua conta a qualquer momento pelo canal de contato.',
      'Estes Termos são regidos pela legislação brasileira.',
      `Dúvidas: ${CONTATO_LEGAL}.`,
    ],
  },
]

export default function PaginaTermos() {
  return (
    <LegalPage
      titulo="Termos de Uso"
      atualizadoEm="5 de dezembro de 2026"
      introducao="Estes Termos regem o uso do Start Pro, plataforma de recrutamento e gestão de pessoas da Byte Code Group."
      secoes={SECOES}
    />
  )
}
