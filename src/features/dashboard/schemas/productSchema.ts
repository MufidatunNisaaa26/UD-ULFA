import { z } from 'zod'

export const productCategories = [
  'ATK',
  'Perlengkapan Sekolah',
  'Perlengkapan Jenazah',
] as const

export type ProductCategory = (typeof productCategories)[number]

export const productSchema = z
  .object({
    namaProduk: z
      .string()
      .trim()
      .min(1, 'Nama produk wajib diisi.')
      .min(3, 'Nama produk minimal 3 karakter agar jelas di struk kasir.')
      .max(100, 'Nama produk maksimal 100 karakter.'),
    kategori: z.enum(productCategories, {
      message: 'Kategori produk wajib dipilih (ATK, Perlengkapan Sekolah, atau Perlengkapan Jenazah).',
    }),
    hargaBeli: z
      .number({
        message: 'Harga modal/beli harus berupa angka valid.',
      })
      .min(100, 'Harga modal/beli minimal Rp 100.')
      .optional(),
    harga: z
      .number({
        message: 'Harga jual produk harus berupa angka valid.',
      })
      .min(100, 'Harga jual produk minimal Rp 100.'),
    stok: z
      .string()
      .trim()
      .min(1, 'Jumlah stok produk wajib diisi.')
      .refine(
        (val) => /\d+/.test(val),
        'Format stok harus menyertakan angka kuantitas (contoh: 10 Pcs, 5 Pak, 12 Roll).'
      ),
  })
  .superRefine((data, ctx) => {
    // Validasi konsep bisnis retail: Harga jual tidak boleh di bawah harga modal (menghindari kerugian)
    if (data.hargaBeli !== undefined && data.hargaBeli > 0) {
      if (data.harga < data.hargaBeli) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['harga'],
          message: `Konsep bisnis: Harga jual (Rp ${data.harga.toLocaleString(
            'id-ID'
          )}) tidak boleh lebih murah dari harga modal/beli (Rp ${data.hargaBeli.toLocaleString(
            'id-ID'
          )}).`,
        })
      }
    }

    // Validasi kuantitas stok tidak boleh minus
    const matchDigits = data.stok.match(/\d+/)
    if (matchDigits) {
      const qty = parseInt(matchDigits[0], 10)
      if (qty < 0 || isNaN(qty)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['stok'],
          message: 'Kuantitas stok barang tidak boleh bernilai negatif.',
        })
      }
    }
  })

export type ProductFormValues = z.infer<typeof productSchema>
