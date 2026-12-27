import { create } from 'zustand'
import { api, type ApiTransactionReceipt } from '../../../services/api'
import type { TransactionItem, CheckoutFormValues } from '../schemas/transactionSchema'
import { useFinanceStore } from './useFinanceStore'
import { useProductStore } from './useProductStore'

export interface CompletedTransaction extends CheckoutFormValues {
  id: string
  backendId?: number
  date: string
  time: string
  cashierName: string
}

// Data dummy telah dihapus. Semua transaksi dimuat langsung dari Backend API (/api/laporan).
export const INITIAL_COMPLETED_TRANSACTIONS: CompletedTransaction[] = []

function loadLocalTransactions(): CompletedTransaction[] {
  try {
    const raw = localStorage.getItem('udulfa_local_completed_transactions_v1')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        // Hapus jika ada data dummy lama
        const isMock = parsed.some(
          (t: any) =>
            t.id === '#TRX-20261121-001' ||
            t.transactionNumber === '#TRX-20261121-001' ||
            (t.items && t.items.some((i: any) => i.id?.startsWith('cart-trx-001')))
        )
        if (isMock) {
          localStorage.removeItem('udulfa_local_completed_transactions_v1')
          return []
        }
        return parsed
      }
    }
    return []
  } catch {
    return []
  }
}

function saveLocalTransactions(transactions: CompletedTransaction[]) {
  try {
    localStorage.setItem(
      'udulfa_local_completed_transactions_v1',
      JSON.stringify(transactions)
    )
  } catch {
    // ignore
  }
}

interface TransactionState {
  cartItems: TransactionItem[]
  transactionCount: number
  completedTransactions: CompletedTransaction[]
  isLoading: boolean
  error: string | null
  fetchTransactions: () => Promise<void>
  fetchTransactionDetail: (backendId: number) => Promise<void>
  addItem: (product: {
    id: string
    name: string
    price: number
    imageUrl?: string
    category?: string
  }) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, delta: number) => void
  clearCart: () => void
  saveTransaction: (
    checkout: CheckoutFormValues,
    cashierName?: string
  ) => Promise<CompletedTransaction>
  deleteTransaction: (id: string, backendId?: number) => Promise<boolean>
}

const INITIAL_CART: TransactionItem[] = []

export const useTransactionStore = create<TransactionState>((set, get) => ({
  cartItems: INITIAL_CART,
  transactionCount: loadLocalTransactions().length,
  completedTransactions: loadLocalTransactions(),
  isLoading: false,
  error: null,

  fetchTransactions: async () => {
    set({ isLoading: true, error: null })
    try {
      const reports = await api.transaksi.getLaporan()
      if (Array.isArray(reports)) {
        const existingMap = new Map<number, TransactionItem[]>()
        get().completedTransactions.forEach((tx) => {
          if (tx.backendId && tx.items && tx.items.length > 0) {
            existingMap.set(tx.backendId, tx.items)
          }
        })

        const mapped: CompletedTransaction[] = reports.map((r: ApiTransactionReceipt) => {
          const d = r.tanggal ? new Date(r.tanggal) : new Date()
          const dateStr = d.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })
          const timeStr =
            d.toLocaleTimeString('id-ID', {
              hour: '2-digit',
              minute: '2-digit',
            }) + ' WIB'

          const mappedItems: TransactionItem[] =
            r.items && r.items.length > 0
              ? r.items.map((it, idx) => ({
                  id: `trx-${r.id}-${idx}`,
                  productId: String(it.produk_id),
                  name: it.nama || `Produk #${it.produk_id}`,
                  unitPrice: it.subtotal && it.jumlah ? it.subtotal / it.jumlah : 0,
                  quantity: it.jumlah,
                  subtotal: it.subtotal || 0,
                }))
              : existingMap.get(r.id) || []

          return {
            id: r.no_transaksi || String(r.id),
            backendId: r.id,
            transactionNumber: r.no_transaksi || `#TRX-${r.id}`,
            date: dateStr,
            time: timeStr,
            cashierName: 'Kasir UD Ulfa',
            subtotal: Number(r.total_harga) || 0,
            discount: 0,
            totalBayar: Number(r.total_harga) || 0,
            cashReceived: Number(r.uang_diterima) || Number(r.total_harga) || 0,
            change: Number(r.kembalian) || 0,
            paymentMethod: (r.metode_pembayaran as any) || 'Tunai',
            items: mappedItems,
          }
        })

        saveLocalTransactions(mapped)
        set({
          completedTransactions: mapped,
          transactionCount: mapped.length,
          isLoading: false,
        })
      } else {
        set({ completedTransactions: loadLocalTransactions(), isLoading: false })
      }
    } catch (err: any) {
      console.warn('Backend API transaksi offline, menggunakan cache lokal:', err)
      set({
        completedTransactions: loadLocalTransactions(),
        isLoading: false,
        error: err.message || 'Gagal sinkron transaksi dari server',
      })
    }
  },

  fetchTransactionDetail: async (backendId: number) => {
    if (!backendId || backendId <= 0) return
    try {
      const detail = await api.transaksi.getDetailLaporan(backendId)
      if (!detail || !Array.isArray(detail.items)) return

      const mappedItems: TransactionItem[] = detail.items.map((it, idx) => ({
        id: `trx-${backendId}-${idx}`,
        productId: String(it.produk_id),
        name: it.nama || `Produk #${it.produk_id}`,
        unitPrice: it.subtotal && it.jumlah ? it.subtotal / it.jumlah : 0,
        quantity: it.jumlah,
        subtotal: it.subtotal || 0,
      }))

      const updated = get().completedTransactions.map((tx) =>
        tx.backendId === backendId
          ? {
              ...tx,
              items: mappedItems,
              cashReceived:
                detail.uang_diterima != null
                  ? Number(detail.uang_diterima)
                  : tx.cashReceived,
              change:
                detail.kembalian != null ? Number(detail.kembalian) : tx.change,
            }
          : tx
      )
      saveLocalTransactions(updated)
      set({ completedTransactions: updated })
    } catch (err) {
      console.warn(`Gagal memuat detail laporan transaksi #${backendId}:`, err)
    }
  },

  addItem: (product) => {
    set((state) => {
      const existing = state.cartItems.find(
        (item) => item.productId === product.id
      )
      if (existing) {
        const updatedQty = existing.quantity + 1
        return {
          cartItems: state.cartItems.map((item) =>
            item.productId === product.id
              ? {
                  ...item,
                  quantity: updatedQty,
                  subtotal: updatedQty * item.unitPrice,
                }
              : item
          ),
        }
      }

      const newItem: TransactionItem = {
        id: `cart-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        productId: product.id,
        name: product.name,
        unitPrice: product.price,
        quantity: 1,
        subtotal: product.price,
        imageUrl: product.imageUrl,
        category: product.category,
      }
      return { cartItems: [...state.cartItems, newItem] }
    })
  },

  removeItem: (id) => {
    set((state) => ({
      cartItems: state.cartItems.filter((item) => item.id !== id),
    }))
  },

  updateQuantity: (id, delta) => {
    set((state) => {
      const item = state.cartItems.find((i) => i.id === id)
      if (!item) return state

      const nextQty = item.quantity + delta
      if (nextQty <= 0) {
        return {
          cartItems: state.cartItems.filter((i) => i.id !== id),
        }
      }

      return {
        cartItems: state.cartItems.map((i) =>
          i.id === id
            ? {
                ...i,
                quantity: nextQty,
                subtotal: nextQty * i.unitPrice,
              }
            : i
        ),
      }
    })
  },

  clearCart: () => {
    set({ cartItems: [] })
  },

  saveTransaction: async (checkout, cashierName = 'Kasir UD Ulfa') => {
    const now = new Date()
    let record: CompletedTransaction = {
      ...checkout,
      id: checkout.transactionNumber || `TRX-${Date.now()}`,
      date: now.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      time:
        now.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        }) + ' WIB',
      cashierName,
    }

    // 1. Simpan ke backend API
    let syncedWithBackend = false
    try {
      const numericFallbackId = parseInt(
        checkout.items[0]?.productId.replace(/\D/g, '') || '1',
        10
      )
      const res = await api.transaksi.create({
        items: checkout.items.map((item) => ({
          produk_id:
            parseInt(item.productId.replace(/\D/g, ''), 10) ||
            numericFallbackId ||
            1,
          jumlah: item.quantity,
        })),
        metode_pembayaran: checkout.paymentMethod || 'Tunai',
        no_transaksi: checkout.transactionNumber,
        uang_diterima: checkout.cashReceived,
      })

      if (res && res.id) {
        record.backendId = res.id
        if (res.no_transaksi) record.transactionNumber = res.no_transaksi
        syncedWithBackend = true
      }
    } catch (err) {
      console.warn('Gagal simpan transaksi ke server BE, tetap disimpan di lokal:', err)
    }

    const current =
      get().completedTransactions.length > 0
        ? get().completedTransactions
        : loadLocalTransactions()
    const updated = [record, ...current]
    saveLocalTransactions(updated)

    set((state) => ({
      transactionCount: state.transactionCount + 1,
      completedTransactions: updated,
      cartItems: [],
    }))

    if (syncedWithBackend) {
      // Backend sudah otomatis mengurangi stok & mencatat laporan pemasukan
      await useFinanceStore.getState().fetchTransactions()
    } else {
      // Fallback offline: kurangi stok dan catat pemasukan secara lokal
      try {
        const productStore = useProductStore.getState()
        if (productStore && checkout.items) {
          checkout.items.forEach((item) => {
            const prod = productStore.products.find(
              (p) => p.id === item.productId || p.namaProduk === item.name
            )
            if (prod) {
              const nextQty = Math.max(0, prod.stokJumlah - item.quantity)
              productStore.updateProduct(prod.id, {
                stokJumlah: nextQty,
                stokText: `${nextQty} ${prod.stokSatuan || 'Pcs'}`,
              })
            }
          })
        }
      } catch (e) {
        console.warn('Gagal kurangi stok lokal:', e)
      }

      try {
        useFinanceStore.getState().addIncome({
          noTransaksi: checkout.transactionNumber || record.id,
          nominal: checkout.totalBayar,
        })
      } catch (e) {
        console.warn('Gagal catat pemasukan keuangan:', e)
      }
    }

    return record
  },

  deleteTransaction: async (id: string, backendId?: number) => {
    const current =
      get().completedTransactions.length > 0
        ? get().completedTransactions
        : loadLocalTransactions()
    const targetTx = current.find(
      (t) => t.id === id || t.transactionNumber === id
    )
    const updated = current.filter(
      (t) => t.id !== id && t.transactionNumber !== id
    )
    saveLocalTransactions(updated)
    set({ completedTransactions: updated })

    const targetId = backendId || targetTx?.backendId || null
    if (targetId && targetId > 0) {
      try {
        await api.transaksi.void(targetId)
        return true
      } catch (err) {
        console.warn('Gagal membatalkan transaksi di server:', err)
        return false
      }
    }
    return false
  },
}))
