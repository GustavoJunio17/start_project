import { Resend } from 'resend'
import nodemailer from 'nodemailer'

// Instanciado sob demanda: o construtor lanca sem RESEND_API_KEY, e o Next
// avalia o topo do modulo durante o build, quando a chave pode nao existir.
let resend: Resend | null = null

function getResend() {
  if (!process.env.RESEND_API_KEY) return null
  if (!resend) resend = new Resend(process.env.RESEND_API_KEY)
  return resend
}

interface EmailOptions {
  to: string
  subject: string
  html: string
}

function getSmtpTransport() {
  const host = process.env.SMTP_HOST
  const port = parseInt(process.env.SMTP_PORT || '587')
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  if (!host || !user || !pass) return null
  return nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass } })
}

export async function sendEmail({ to, subject, html }: EmailOptions) {
  // Tenta SMTP primeiro se configurado
  const smtp = getSmtpTransport()
  if (smtp) {
    await smtp.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      html,
    })
    return
  }

  // Fallback: Resend
  const client = getResend()
  if (!client) {
    throw new Error('Nenhum provedor de e-mail configurado (SMTP_* ou RESEND_API_KEY)')
  }

  const result = await client.emails.send({
    from: process.env.RESEND_FROM_EMAIL || 'noreply@start.local',
    to,
    subject,
    html,
  })

  if (result.error) {
    console.error('Resend error:', result.error)
    throw new Error(result.error.message)
  }

  return result
}

export function getInviteEmailHTML(inviteUrl: string, email: string, role: string, empresaNome: string): string {
  const roleLabel: Record<string, string> = {
    gestor_rh: 'Gestor de RH',
    colaborador: 'Colaborador',
    admin: 'Administrador',
  }
  const roleNome = roleLabel[role] || role

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Convite para a equipe - ${empresaNome}</title>
        <style>
          body { font-family: Arial, sans-serif; background-color: #f0f4f8; margin: 0; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
          .header { background: linear-gradient(135deg, #00D4FF, #0066FF); padding: 32px 40px; text-align: center; }
          .header h1 { color: white; margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.5px; }
          .header p { color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 14px; }
          .content { padding: 40px; }
          .content p { color: #444; line-height: 1.6; font-size: 15px; margin: 0 0 16px; }
          .badge { display: inline-block; padding: 4px 12px; background-color: #e0f7ff; color: #0066cc; border-radius: 20px; font-size: 13px; font-weight: 600; margin-bottom: 24px; }
          .button { display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #00D4FF, #0066FF); color: white !important; text-decoration: none; border-radius: 8px; font-weight: 700; font-size: 15px; margin: 24px 0; }
          .link-box { background: #f5f7fa; border: 1px solid #e0e4ea; border-radius: 6px; padding: 12px 16px; font-size: 12px; color: #666; word-break: break-all; margin-top: 8px; }
          .footer { padding: 20px 40px; border-top: 1px solid #f0f0f0; text-align: center; }
          .footer p { color: #999; font-size: 12px; margin: 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>START PRO</h1>
            <p>Plataforma de RH</p>
          </div>
          <div class="content">
            <p>Olá,</p>
            <p>Você foi convidado(a) para fazer parte da equipe de <strong>${empresaNome}</strong> na plataforma <strong>Start PRO</strong>.</p>
            <span class="badge">Função: ${roleNome}</span>
            <p>Clique no botão abaixo para criar sua conta e começar a usar a plataforma:</p>
            <div style="text-align: center;">
              <a href="${inviteUrl}" class="button">Criar Minha Conta</a>
            </div>
            <p style="font-size: 13px; color: #888;">Ou acesse diretamente o link:</p>
            <div class="link-box">${inviteUrl}</div>
            <p style="font-size: 13px; color: #aaa; margin-top: 24px;">Este convite é válido por 7 dias e foi enviado para <strong>${email}</strong>. Se não esperava este e-mail, pode ignorá-lo com segurança.</p>
          </div>
          <div class="footer">
            <p>© Start PRO — Plataforma de RH</p>
          </div>
        </div>
      </body>
    </html>
  `
}

export function getPasswordResetEmailHTML(resetUrl: string, email: string): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Redefinir Senha</title>
        <style>
          body { font-family: Arial, sans-serif; background-color: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; background-color: white; border-radius: 8px; }
          .header { text-align: center; margin-bottom: 30px; }
          .header h1 { color: #333; margin: 0; }
          .content { margin: 20px 0; }
          .button { display: inline-block; padding: 12px 24px; background-color: #0066cc; color: white; text-decoration: none; border-radius: 4px; margin: 20px 0; }
          .footer { margin-top: 30px; font-size: 12px; color: #666; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Redefinir Senha</h1>
          </div>
          <div class="content">
            <p>Olá,</p>
            <p>Você solicitou para redefinir sua senha. Clique no botão abaixo para continuar:</p>
            <a href="${resetUrl}" class="button">Redefinir Senha</a>
            <p>Ou copie o link abaixo:</p>
            <p><code>${resetUrl}</code></p>
            <p>Este link expira em 1 hora.</p>
            <p>Se não solicitou a redefinição de senha, ignore este email.</p>
          </div>
          <div class="footer">
            <p>© Start - Plataforma de RH</p>
          </div>
        </div>
      </body>
    </html>
  `
}
