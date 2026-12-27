import { create } from 'zustand'
import {
  api,
  type ApiExpense,
  type ApiTransactionReceipt,
  type ApiFinanceRekap,
  type ApiFinanceDailyPoint,
} from '../../../services/api'

export interface FinancialTransaction {
  id: string
  backendId?: number
  no: number
  tanggalWaktu: string
  isoDate?: string
  keterangan: string
  kategori: 'Pemasukan' | 'Pengeluaran'
  nominal: number
}

// Data dummy telah dihapus. Semua riwayat transaksi keuangan dimuat langsung dari Backend API (/api/laporan & /api/pengeluaran).
export const INITIAL_MOCK_FINANCE: FinancialTransaction[] = []

function loadLocalFinance(): FinancialTransaction[] {
  try {
    const raw = localStorage.getItem('udulfa_finance_records_v1')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        // Hapus jika ada data dummy lama
        const isMock = parsed.some(
          (t: any) =>
            t.id === 'FT-TRX-20261121-001' ||
            t.keterangan?.includes('Belanja Stok ATK & Buku SiDU') ||
            t.keterangan?.includes('Pembelian Kain Kafan Mori')
        )
        if (isMock) {
          localStorage.removeItem('udulfa_finance_records_v1')
          localStorage.removeItem('udulfa_local_expenses')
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

function saveLocalFinance(transactions: FinancialTransaction[]) {
  try {
    localStorage.setItem('udulfa_finance_records_v1', JSON.stringify(transactions))
  } catch {
    // ignore
  }
}

interface FinanceState {
  transactions: FinancialTransaction[]
  rekap: ApiFinanceRekap | null
  financeGrafik: ApiFinanceDailyPoint[]
  isLoading: boolean
  error: string | null
  fetchTransactions: () => Promise<void>
  addExpense: (expense: {
    namaKegiatan: string
    tanggal: string
    waktu?: string
    nominal: number
  }) => Promise<boolean>
  updateExpense: (
    id: string,
    backendId: number | undefined,
    expense: {
      namaKegiatan: string
      tanggal: string
      nominal: number
    }
  ) => Promise<boolean>
  addIncome: (income: {
    noTransaksi: string
    nominal: number
    tanggal?: string
    waktu?: string
  }) => void
  deleteExpense: (id: string, backendId?: number) => Promise<boolean>
  resetFinance: () => void
}

export const useFinanceStore = create<FinanceState>((set, get) => ({
  transactions: loadLocalFinance(),
  rekap: null,
  financeGrafik: [],
  isLoading: false,
  error: null,

  fetchTransactions: async () => {
    set({ isLoading: true, error: null })
    try {
      const [laporan, expenses, rekap, grafik] = await Promise.all([
        api.transaksi.getLaporan().catch(() => null),
        api.pengeluaran.getAll().catch(() => null),
        api.keuangan.getRekap().catch(() => null),
        api.keuangan.getGrafik(30).catch(() => null),
      ])

      if (rekap) {
        set({ rekap })
      }
      if (Array.isArray(grafik)) {
        set({ financeGrafik: grafik })
      }

      // Jika API offline (kedua endpoint gagal), gunakan data lokal
      if (!laporan && !expenses) {
        const mem = get().transactions
        set({ transactions: mem && mem.length > 0 ? mem : loadLocalFinance(), isLoading: false })
        return
      }

      const pemasukanList: FinancialTransaction[] = (laporan || []).map((trx: ApiTransactionReceipt) => {
        const d = trx.tanggal ? new Date(trx.tanggal) : new Date()
        const dateStr = d.toLocaleDateString('id-ID', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        })
        const timeStr = d.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        })
        return {
          id: `TRX-${trx.id}`,
          backendId: trx.id,
          no: 0,
          tanggalWaktu: `${dateStr}, ${timeStr}`,
          isoDate: trx.tanggal,
          keterangan: `Penjualan Kasir (${trx.no_transaksi})`,
          kategori: 'Pemasukan',
          nominal: Number(trx.total_harga) || 0,
        }
      })

      const pengeluaranList: FinancialTransaction[] = (expenses || []).map((exp: ApiExpense) => {
        const d = exp.tanggal ? new Date(exp.tanggal) : new Date()
        const dateStr = d.toLocaleDateString('id-ID', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        })
        const timeStr = d.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        })
        return {
          id: `EXP-${exp.id}`,
          backendId: exp.id,
          no: 0,
          tanggalWaktu: `${dateStr}, ${timeStr}`,
          isoDate: exp.tanggal,
          keterangan: exp.keterangan,
          kategori: 'Pengeluaran',
          nominal: Number(exp.jumlah) || 0,
        }
      })

      // Gabungkan dan urutkan transaksi dari yang paling baru
      const merged = [...pemasukanList, ...pengeluaranList]
        .sort((a, b) => {
          const timeA = a.isoDate ? new Date(a.isoDate).getTime() : 0
          const timeB = b.isoDate ? new Date(b.isoDate).getTime() : 0
          return timeB - timeA
        })
        .map((tx, idx) => ({
          ...tx,
          no: idx + 1,
        }))

      saveLocalFinance(merged)
      set({ transactions: merged, isLoading: false })
    } catch (err: any) {
      console.warn('Gagal memuat laporan transaksi & pengeluaran:', err)
      const mem = get().transactions
      set({
        transactions: mem && mem.length > 0 ? mem : loadLocalFinance(),
        isLoading: false,
        error: err.message || 'Gagal sinkron keuangan dari server',
      })
    }
  },

  addExpense: async ({ namaKegiatan, tanggal, waktu, nominal }) => {
    let isoDate: string | undefined
    try {
      const parts = tanggal.split('/')
      if (parts.length === 3) {
        isoDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`
      }
    } catch {
      isoDate = new Date().toISOString().slice(0, 10)
    }

    const now = new Date()
    const fallbackTime = now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    })
    const finalTime = waktu ? waktu.replace(/\s*WIB/i, '').trim() : fallbackTime
    const newTx: FinancialTransaction = {
      id: `FT-${Date.now()}`,
      no: 1,
      tanggalWaktu: `${tanggal}, ${finalTime}`,
      isoDate: isoDate || new Date().toISOString(),
      keterangan: namaKegiatan,
      kategori: 'Pengeluaran',
      nominal,
    }

    const currentLocal = get().transactions.length > 0 ? get().transactions : loadLocalFinance()
    const updated = [newTx, ...currentLocal].map((t, idx) => ({ ...t, no: idx + 1 }))
    saveLocalFinance(updated)
    set({ transactions: updated })

    try {
      await api.pengeluaran.create({
        keterangan: namaKegiatan,
        jumlah: nominal,
        tanggal: isoDate,
      })
      // Refresh setelah berhasil disimpan di server agar backendId langsung terisi
      await get().fetchTransactions()
      return true
    } catch (err) {
      console.warn('Backend API offline, pengeluaran tersimpan aman di lokal:', err)
      return false
    }
  },

  updateExpense: async (id, backendId, { namaKegiatan, tanggal, nominal }) => {
    let isoDate: string | undefined
    try {
      const parts = tanggal.split('/')
      if (parts.length === 3) {
        isoDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`
      }
    } catch {
      isoDate = new Date().toISOString().slice(0, 10)
    }

    const currentLocal = get().transactions.length > 0 ? get().transactions : loadLocalFinance()
    const targetTx = currentLocal.find((tx) => tx.id === id)
    const updated = currentLocal.map((tx) =>
      tx.id === id
        ? {
            ...tx,
            keterangan: namaKegiatan,
            nominal,
            isoDate: isoDate || tx.isoDate,
            tanggalWaktu: `${tanggal}, ${tx.tanggalWaktu.split(',')[1]?.trim() || '00:00'}`,
          }
        : tx
    )
    saveLocalFinance(updated)
    set({ transactions: updated })

    const parsedExpId = id.startsWith('EXP-')
      ? parseInt(id.replace('EXP-', ''), 10)
      : null
    const targetId = backendId || targetTx?.backendId || parsedExpId
    if (targetId && targetId > 0) {
      try {
        await api.pengeluaran.update(targetId, {
          keterangan: namaKegiatan,
          jumlah: nominal,
          tanggal: isoDate,
        })
        await get().fetchTransactions()
        return true
      } catch (err) {
        console.warn('Gagal memperbarui pengeluaran di server:', err)
        return false
      }
    }
    return true
  },

  addIncome: ({ noTransaksi, nominal, tanggal, waktu }) => {
    const now = new Date()
    const dateStr =
      tanggal ||
      now.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    const timeStr =
      waktu ||
      now.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      })
    const newTx: FinancialTransaction = {
      id: `TRX-${Date.now()}`,
      no: 1,
      tanggalWaktu: `${dateStr}, ${timeStr}`,
      isoDate: now.toISOString(),
      keterangan: `Penjualan Kasir (${noTransaksi})`,
      kategori: 'Pemasukan',
      nominal,
    }

    const currentLocal = get().transactions.length > 0 ? get().transactions : loadLocalFinance()
    const updated = [newTx, ...currentLocal].map((t, idx) => ({ ...t, no: idx + 1 }))
    saveLocalFinance(updated)
    set({ transactions: updated })
  },

  deleteExpense: async (id: string, backendId?: number) => {
    const currentLocal = get().transactions.length > 0 ? get().transactions : loadLocalFinance()
    const targetTx = currentLocal.find((tx) => tx.id === id)
    const updated = currentLocal
      .filter((tx) => tx.id !== id)
      .map((t, idx) => ({ ...t, no: idx + 1 }))
    saveLocalFinance(updated)
    set({ transactions: updated })

    // Hanya panggil API hapus pengeluaran jika punya backendId valid (atau id berawalan EXP-)
    const parsedExpId = id.startsWith('EXP-')
      ? parseInt(id.replace('EXP-', ''), 10)
      : null
    const targetId = backendId || targetTx?.backendId || parsedExpId
    if (targetId && targetId > 0) {
      try {
        await api.pengeluaran.delete(targetId)
        await get().fetchTransactions()
        return true
      } catch (err) {
        console.warn('Gagal menghapus pengeluaran di server:', err)
      }
    }
    return true
  },

  resetFinance: () => {
    localStorage.removeItem('udulfa_finance_records_v1')
    localStorage.removeItem('udulfa_local_expenses')
    set({ transactions: [] })
  },
}))
