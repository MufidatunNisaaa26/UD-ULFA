import { z } from 'zod'

export const expenseSchema = z
  .object({
    namaKegiatan: z
      .string()
      .trim()
      .min(1, 'Nama keperluan / pengeluaran wajib diisi.')
      .min(3, 'Nama pengeluaran minimal 3 karakter (contoh: Belanja Kertas HVS SiDU, Biaya Listrik Toko).')
      .max(100, 'Nama pengeluaran maksimal 100 karakter.'),
    tanggal: z
      .string()
      .trim()
      .min(1, 'Tanggal pengeluaran wajib diisi.')
      .regex(
        /^\d{1,2}\/\d{1,2}\/\d{4}$/,
        'Format tanggal harus berformat DD/MM/YYYY (contoh: 25/11/2026).'
      ),
    waktu: z.string().optional(),
    nominal: z
      .number({
        message: 'Nominal pengeluaran wajib diisi.',
      })
      .min(1, 'Nominal pengeluaran wajib diisi.')
      .min(500, 'Nominal pengeluaran toko minimal Rp 500.')
      .max(1_000_000_000, 'Nominal pengeluaran tidak boleh melebihi Rp 1 Milyar.'),
  })
  .superRefine((data, ctx) => {
    // Validasi kalender riil (apakah tanggal valid di kalender)
    const parts = data.tanggal.split('/')
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10)
      const month = parseInt(parts[1], 10)
      const year = parseInt(parts[2], 10)

      if (month < 1 || month > 12) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['tanggal'],
          message: 'Bulan tidak valid (harus 01 sampai 12).',
        })
      } else if (day < 1 || day > 31) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['tanggal'],
          message: 'Hari/tanggal tidak valid (harus 01 sampai 31).',
        })
      } else if (year < 2020 || year > 2099) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['tanggal'],
          message: 'Tahun transaksi harus antara 2020 hingga 2099.',
        })
      }
    }
  })

export type ExpenseFormValues = z.infer<typeof expenseSchema>
