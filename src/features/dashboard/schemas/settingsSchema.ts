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
      .optional()
      .refine(
        (val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
        'Format alamat email tidak valid.'
      ),
    no_wa: z
      .string()
      .trim()
      .optional()
      .refine(
        (val) => {
          if (!val) return true
          const digits = val.replace(/\D/g, '')
          return digits.length >= 9 && digits.length <= 15
        },
        'Nomor WhatsApp harus berisi 9–15 digit angka (contoh: 085704104995).'
      ),
    password_lama: z.string().optional(),
    password_baru: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    const newPw = data.password_baru?.trim() || ''
    const oldPw = data.password_lama?.trim() || ''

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

export const userRoles = ['admin', 'kasir'] as const
export type ManagedUserRole = (typeof userRoles)[number]

export const createUserSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Username minimal 3 karakter.')
    .max(50, 'Username maksimal 50 karakter.')
    .regex(
      /^[a-zA-Z0-9_.-]+$/,
      'Username hanya boleh huruf, angka, titik, atau garis bawah.'
    ),
  nama: z
    .string()
    .trim()
    .min(2, 'Nama lengkap minimal 2 karakter.')
    .max(100, 'Nama maksimal 100 karakter.'),
  email: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      'Format alamat email tidak valid.'
    ),
  no_wa: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => {
        if (!val) return true
        const digits = val.replace(/\D/g, '')
        return digits.length >= 9 && digits.length <= 15
      },
      'Nomor WhatsApp harus berisi 9–15 digit angka.'
    ),
  role: z.enum(userRoles, {
    message: 'Role harus dipilih (admin atau kasir).',
  }),
  password: z
    .string()
    .min(8, 'Kata sandi minimal 8 karakter.')
    .refine((val) => !/\s/.test(val), 'Kata sandi tidak boleh mengandung spasi.'),
})

export const updateUserSchema = z.object({
  nama: z
    .string()
    .trim()
    .min(2, 'Nama lengkap minimal 2 karakter.')
    .max(100, 'Nama maksimal 100 karakter.'),
  email: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      'Format alamat email tidak valid.'
    ),
  no_wa: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => {
        if (!val) return true
        const digits = val.replace(/\D/g, '')
        return digits.length >= 9 && digits.length <= 15
      },
      'Nomor WhatsApp harus berisi 9–15 digit angka.'
    ),
  role: z.enum(userRoles, {
    message: 'Role harus dipilih (admin atau kasir).',
  }),
  password: z
    .string()
    .optional()
    .refine(
      (val) => !val || (val.length >= 8 && !/\s/.test(val)),
      'Kata sandi baru minimal 8 karakter dan tanpa spasi.'
    ),
})

export type ProfileUpdateValues = z.infer<typeof profileUpdateSchema>
export type CreateUserValues = z.infer<typeof createUserSchema>
export type UpdateUserValues = z.infer<typeof updateUserSchema>
