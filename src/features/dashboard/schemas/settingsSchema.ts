import { z } from 'zod'

export const profileUpdateSchema = z
  .object({
    nama: z
      .string()
      .trim()
      .min(1, 'Nama lengkap wajib diisi.')
      .min(2, 'Nama minimal 2 karakter.')
      .max(100, 'Nama maksimal 100 karakter.'),
    email: z
      .string()
      .trim()
      .min(1, 'Email wajib diisi.')
      .refine(
        (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
        'Format alamat email tidak valid.'
      ),
    no_wa: z
      .string()
      .trim()
      .min(1, 'Nomor WhatsApp wajib diisi.')
      .refine(
        (val) => {
          const digits = val.replace(/\D/g, '')
          return digits.length >= 9 && digits.length <= 15
        },
        'Nomor WhatsApp harus berisi 9–15 digit angka (contoh: 081229803466).'
      ),
    password_lama: z.string().optional(),
    password_baru: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    const newPw = data.password_baru?.trim() || ''
    const oldPw = data.password_lama?.trim() || ''

    if (oldPw.length > 0 && newPw.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['password_baru'],
        message: 'Kata sandi baru wajib diisi.',
      })
    }

    if (newPw.length > 0) {
      if (!oldPw) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['password_lama'],
          message: 'Kata sandi lama wajib diisi untuk mengganti kata sandi.',
        })
      }
      if (newPw.length < 8) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['password_baru'],
          message: 'Kata sandi baru minimal 8 karakter.',
        })
      }
      if (/\s/.test(newPw)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['password_baru'],
          message: 'Kata sandi baru tidak boleh mengandung spasi.',
        })
      }
    }
  })

export type ProfileUpdateValues = z.infer<typeof profileUpdateSchema>
