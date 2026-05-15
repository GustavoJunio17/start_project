import LandingPageEmpresa from '@/components/landing/LandingPageEmpresa'

export default function EmpresasPage() {
  const whatsapp = process.env.WHATSAPP_NUMBER ?? '5511999999999'
  return <LandingPageEmpresa whatsapp={whatsapp} />
}
