import { z } from 'zod'

export const forgotPasswordSchema = z
  .object({
    idKasir: z.string().trim().optional(),
    method: z.enum(['whatsapp', 'email']),
    phoneNumber: z.string().trim().optional(),
    email: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.method === 'whatsapp') {
      const cleanPhone = (data.phoneNumber || '').replace(/\D/g, '')
      if (!data.phoneNumber || cleanPhone.length < 8) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['phoneNumber'],
          message: 'Nomor WhatsApp terdaftar wajib diisi minimal 8 digit angka.',
        })
      } else if (cleanPhone.length > 15) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['phoneNumber'],
          message: 'Nomor WhatsApp tidak boleh melebihi 15 digit angka.',
        })
      }
    } else if (data.method === 'email') {
      if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['email'],
          message: 'Format alamat email tidak valid (contoh: admin@udulfa.com).',
        })
      }
    }
  })

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>
