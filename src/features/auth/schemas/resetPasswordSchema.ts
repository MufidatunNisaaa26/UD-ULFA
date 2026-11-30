import { z } from 'zod'

export const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(1, 'Kata sandi baru wajib diisi.')
      .min(6, 'Kata sandi baru minimal 6 karakter.')
      .refine((val) => !/\s/.test(val), {
        message: 'Kata sandi tidak boleh mengandung spasi.',
      }),
    confirmPassword: z
      .string()
      .min(1, 'Konfirmasi kata sandi wajib diisi.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Konfirmasi kata sandi tidak cocok dengan kata sandi baru.',
    path: ['confirmPassword'],
  })

export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>
