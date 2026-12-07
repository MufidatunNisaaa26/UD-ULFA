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
      const rawPhone = (data.phoneNumber || '').trim()
      const cleanPhone = rawPhone.replace(/\D/g, '')
      if (!rawPhone) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['phoneNumber'],
          message: 'Nomor WhatsApp wajib diisi.',
        })
      } else if (cleanPhone.length < 8) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['phoneNumber'],
          message: 'Nomor WhatsApp minimal 8 digit angka.',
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
      if (!val) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['email'],
          message: 'Username atau Email wajib diisi.',
        })
        return
      }
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)
      const isUsername = /^[a-zA-Z0-9_.-]{3,50}$/.test(val)
      if (!isEmail && !isUsername) {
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
