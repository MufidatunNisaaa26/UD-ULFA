import { z } from 'zod'

export const otpSchema = z.object({
  otp: z
    .string()
    .min(1, 'Kode OTP wajib diisi.')
    .length(6, 'Kode OTP verifikasi harus terdiri dari 6 digit angka lengkap.')
    .regex(/^\d{6}$/, 'Kode OTP hanya boleh berisi angka (0-9).'),
})

export type OtpFormData = z.infer<typeof otpSchema>
