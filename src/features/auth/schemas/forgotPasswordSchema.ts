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
      const val = (data.email || '').trim()
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)
      const isUsername = /^[a-zA-Z0-9_.-]{3,50}$/.test(val)
      if (!val || (!isEmail && !isUsername)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['email'],
          message:
            'Masukkan Username (min. 3 karakter) atau alamat Email yang valid.',
        })
      }
    }
  })

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>
