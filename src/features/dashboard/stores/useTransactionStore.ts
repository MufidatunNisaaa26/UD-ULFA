import { create } from 'zustand'
import type { TransactionItem, CheckoutFormValues } from '../schemas/transactionSchema'
import { useFinanceStore } from './useFinanceStore'
import { useProductStore } from './useProductStore'

export interface CompletedTransaction extends CheckoutFormValues {
  id: string
  date: string
  time: string
  cashierName: string
}

function loadLocalTransactions(): CompletedTransaction[] {
  try {
    const raw = localStorage.getItem('udulfa_local_completed_transactions_v1')
    return raw ? JSON.parse(raw) : []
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
  ) => CompletedTransaction
  deleteTransaction: (id: string) => void
}

const INITIAL_CART: TransactionItem[] = []

export const useTransactionStore = create<TransactionState>((set) => ({
  cartItems: INITIAL_CART,
  transactionCount: loadLocalTransactions().length,
  completedTransactions: loadLocalTransactions(),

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

  saveTransaction: (checkout, cashierName = 'Kasir UD Ulfa') => {
    const now = new Date()
    const record: CompletedTransaction = {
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

    const current = loadLocalTransactions()
    const updated = [record, ...current]
    saveLocalTransactions(updated)

    // 1. Kurangi stok produk secara lokal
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

    // 2. Catat otomatis ke modul Keuangan sebagai Pemasukan
    try {
      useFinanceStore.getState().addIncome({
        noTransaksi: checkout.transactionNumber || record.id,
        nominal: checkout.totalBayar,
      })
    } catch (e) {
      console.warn('Gagal catat pemasukan keuangan:', e)
    }

    set((state) => ({
      transactionCount: state.transactionCount + 1,
      completedTransactions: updated,
      cartItems: [],
    }))

    return record
  },

  deleteTransaction: (id: string) => {
    const current = loadLocalTransactions()
    const updated = current.filter((t) => t.id !== id && t.transactionNumber !== id)
    saveLocalTransactions(updated)
    set({ completedTransactions: updated })
  },
}))
