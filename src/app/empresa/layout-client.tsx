'use client'

import { AppLayout } from '@/components/layout/AppLayout'
import { RoleGuard } from '@/components/security/RoleGuard'
import { Toaster } from 'sonner'

export function EmpresaLayoutClient({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allowedRoles={['admin', 'gestor_rh']}>
      <AppLayout>{children}</AppLayout>
      <Toaster richColors position="top-right" closeButton />
    </RoleGuard>
  )
}
