import { useState, useMemo, useEffect } from 'react'
import { useProductStore } from '../stores/useProductStore'
import { useTransactionStore, type CompletedTransaction } from '../stores/useTransactionStore'
import { checkoutSchema } from '../schemas/transactionSchema'

export type PosCategoryFilter = 'Semua' | 'ATK' | 'Perlengkapan Sekolah' | 'Perlengkapan Jenazah'

export function useTransactionPos() {
  const { products, fetchProducts } = useProductStore()

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  const {
    cartItems,
    transactionCount,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    saveTransaction,
  } = useTransactionStore()

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<PosCategoryFilter>('Semua')
  const [cashInput, setCashInput] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const [successModalOpen, setSuccessModalOpen] = useState(false)
  const [completedReceipt, setCompletedReceipt] = useState<CompletedTransaction | null>(null)

  // Format live time string (e.g. "11:05 WIB")
  const [currentTime, setCurrentTime] = useState(() => {
    const now = new Date()
    return (
      now.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }) + ' WIB'
    )
  })

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date()
      setCurrentTime(
        now.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        }) + ' WIB'
      )
    }, 30000)
    return () => clearInterval(timer)
  }, [])

  // Tanggal unik untuk nomor transaksi (diinisialisasi sekali)
  const [datePrefix] = useState(() => {
    const now = new Date()
    const yyyy = now.getFullYear()
    const mm = String(now.getMonth() + 1).padStart(2, '0')
    const dd = String(now.getDate()).padStart(2, '0')
    return `${yyyy}${mm}${dd}`
  })

  // Nomor transaksi unik berformat #TRX-YYYYMMDD-008
  const transactionNumber = useMemo(() => {
    const seq = String(transactionCount).padStart(3, '0')
    return `#TRX-${datePrefix}-${seq}`
  }, [datePrefix, transactionCount])

  // Filter Produk
  const posProducts = useMemo(() => {
    return products.map((product) => ({
      id: product.id,
      name: product.namaProduk,
      category: product.kategori,
      price: product.harga,
      stock: product.stokJumlah,
      unit: product.stokSatuan || 'Pcs',
      imageUrl: product.customImageUrl || '',
    }))
  }, [products])

  const filteredProducts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim()
    return posProducts.filter((product) => {
      const matchSearch =
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q)

      const matchCategory =
        selectedCategory === 'Semua' || product.category === selectedCategory

      return matchSearch && matchCategory
    })
  }, [posProducts, searchQuery, selectedCategory])

  // Hitungan Kasir
  const totalItems = useMemo(
    () => cartItems.reduce((acc, item) => acc + item.quantity, 0),
    [cartItems]
  )

  const subtotal = useMemo(
    () => cartItems.reduce((acc, item) => acc + item.subtotal, 0),
    [cartItems]
  )

  const discount = 0
  const totalBayar = Math.max(0, subtotal - discount)

  const cashReceived = useMemo(() => {
    const raw = cashInput.replace(/\D/g, '')
    return raw === '' ? 0 : Number(raw)
  }, [cashInput])

  const kembalian = cashInput.trim() === '' ? 0 : cashReceived - totalBayar

  // Input Uang Diterima
  const handleCashChange = (value: string) => {
    const digitsOnly = value.replace(/\D/g, '')
    if (digitsOnly === '') {
      setCashInput('')
    } else {
      const num = Number(digitsOnly)
      setCashInput(num.toLocaleString('id-ID'))
    }
    setValidationError(null)
  }

  // Set Uang Pas
  const setExactCash = () => {
    setCashInput(totalBayar > 0 ? totalBayar.toLocaleString('id-ID') : '')
    setValidationError(null)
  }

  // Set Cepat (e.g. 20k, 50k, 100k)
  const setQuickCash = (amount: number) => {
    setCashInput(amount.toLocaleString('id-ID'))
    setValidationError(null)
  }

  // Handle Checkout / Simpan Transaksi dengan Zod Schema
  const handleSaveTransaction = async () => {
    // Validasi ketersediaan stok fisik barang sebelum memproses transaksi
    for (const item of cartItems) {
      const prod = products.find(
        (p) => p.id === item.productId || p.namaProduk === item.name
      )
      if (prod && item.quantity > prod.stokJumlah) {
        setValidationError(
          `Kuantitas "${item.name}" (${item.quantity} unit) melebihi stok toko yang tersedia (${prod.stokJumlah} ${prod.stokSatuan || 'unit'}). Kurangi pesanan sebelum pembayaran!`
        )
        return
      }
    }

    const payload = {
      transactionNumber,
      items: cartItems,
      subtotal,
      discount,
      totalBayar,
      cashReceived,
      change: kembalian,
      paymentMethod: 'Tunai' as const,
    }

    const result = checkoutSchema.safeParse(payload)

    if (!result.success) {
      const firstIssue = result.error.issues[0]
      setValidationError(firstIssue?.message || 'Data transaksi belum valid')
      return
    }

    setValidationError(null)

    // 1. Simpan transaksi secara terintegrasi (sinkronisasi ke Backend API, kurangi stok, dan catat pemasukan)
    const receipt = await saveTransaction(result.data)
    setCompletedReceipt(receipt)
    setSuccessModalOpen(true)
    setCashInput('')
    await fetchProducts()
  }

  // Batal Transaksi (Reset keranjang & input)
  const handleCancelTransaction = () => {
    clearCart()
    setCashInput('')
    setValidationError(null)
  }

  const handleCloseSuccessModal = () => {
    setSuccessModalOpen(false)
    setCompletedReceipt(null)
  }

  const handleAddItemWithStock = (product: {
    id: string
    name: string
    price: number
    imageUrl?: string
    category?: string
  }) => {
    const prod = products.find(
      (p) => p.id === product.id || p.namaProduk === product.name
    )
    const latestCart = useTransactionStore.getState().cartItems
    const existing = latestCart.find((item) => item.productId === product.id)
    const currentQty = existing ? existing.quantity : 0
    const availableStock = prod ? prod.stokJumlah : 9999

    if (availableStock <= 0) {
      setValidationError(
        `Barang "${product.name}" sedang habis! Tidak dapat ditambahkan ke keranjang.`
      )
      return
    }

    if (currentQty + 1 > availableStock) {
      setValidationError(
        `Stok produk "${product.name}" tidak mencukupi! Tersisa hanya ${availableStock} unit.`
      )
      return
    }

    setValidationError(null)
    addItem(product)
  }

  const handleUpdateQuantityWithStock = (id: string, delta: number) => {
    const latestCart = useTransactionStore.getState().cartItems
    const item = latestCart.find((i) => i.id === id)
    if (!item) return

    if (delta > 0) {
      const prod = products.find(
        (p) => p.id === item.productId || p.namaProduk === item.name
      )
      const availableStock = prod ? prod.stokJumlah : 9999
      if (item.quantity + delta > availableStock) {
        setValidationError(
          `Jumlah "${item.name}" di keranjang melebihi sisa stok toko (${availableStock} unit).`
        )
        return
      }
    }

    setValidationError(null)
    updateQuantity(id, delta)
  }

  return {
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    filteredProducts,
    cartItems,
    addItem: handleAddItemWithStock,
    removeItem,
    updateQuantity: handleUpdateQuantityWithStock,
    clearCart,
    transactionNumber,
    currentTime,
    totalItems,
    subtotal,
    discount,
    totalBayar,
    cashInput,
    handleCashChange,
    setExactCash,
    setQuickCash,
    cashReceived,
    kembalian,
    validationError,
    handleSaveTransaction,
    handleCancelTransaction,
    successModalOpen,
    completedReceipt,
    handleCloseSuccessModal,
  }
}
