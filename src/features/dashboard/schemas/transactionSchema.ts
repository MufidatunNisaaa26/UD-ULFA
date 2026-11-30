import { z } from 'zod'

export const transactionItemSchema = z.object({
  id: z.string(),
  productId: z.string(),
  name: z.string().min(1, 'Nama produk wajib ada.'),
  unitPrice: z.number().min(0, 'Harga unit tidak valid.'),
  quantity: z.number().min(1, 'Jumlah barang minimal 1 unit.'),
  subtotal: z.number().min(0),
  imageUrl: z.string().optional(),
  category: z.string().optional(),
})

export const checkoutSchema = z
  .object({
    transactionNumber: z.string().min(1, 'Nomor transaksi wajib terisi.'),
    items: z
      .array(transactionItemSchema)
      .min(1, 'Keranjang belanja masih kosong. Pilih minimal 1 produk dari katalog.'),
    subtotal: z.number().min(0),
    discount: z.number().min(0).default(0),
    totalBayar: z.number().min(1, 'Total pembayaran transaksi harus lebih dari 0.'),
    cashReceived: z
      .number({ message: 'Masukkan nominal uang tunai yang diterima dari pembeli.' })
      .min(1, 'Uang tunai pembayaran wajib diisi.'),
    change: z.number(),
    paymentMethod: z.literal('Tunai').default('Tunai'),
  })
  .superRefine((data, ctx) => {
    if (data.cashReceived < data.totalBayar) {
      const shortfall = data.totalBayar - data.cashReceived
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['cashReceived'],
        message: `Uang yang diterima kurang Rp ${shortfall.toLocaleString(
          'id-ID'
        )}. Total belanja: Rp ${data.totalBayar.toLocaleString('id-ID')}.`,
      })
    }
  })

export type TransactionItem = z.infer<typeof transactionItemSchema>
export type CheckoutFormValues = z.infer<typeof checkoutSchema>
