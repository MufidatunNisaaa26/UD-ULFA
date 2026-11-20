import { create } from 'zustand'
import { api, type ApiExpense, type ApiTransactionReceipt } from '../../../services/api'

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

function loadLocalFinance(): FinancialTransaction[] {
  try {
    const raw = localStorage.getItem('udulfa_finance_records_v1')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
    const old = localStorage.getItem('udulfa_local_expenses')
    if (old) {
      const parsed = JSON.parse(old)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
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
  isLoading: boolean
  fetchTransactions: () => Promise<void>
  addExpense: (expense: {
    namaKegiatan: string
    tanggal: string
    waktu?: string
    nominal: number
  }) => Promise<boolean>
  addIncome: (income: {
    noTransaksi: string
    nominal: number
    tanggal?: string
    waktu?: string
  }) => void
  deleteExpense: (id: string, backendId?: number) => Promise<boolean>
}

export const useFinanceStore = create<FinanceState>((set) => ({
  transactions: loadLocalFinance(),
  isLoading: false,

  fetchTransactions: async () => {
    set({ isLoading: true })
    try {
      const [laporan, expenses] = await Promise.all([
        api.transaksi.getLaporan().catch(() => null),
        api.pengeluaran.getAll().catch(() => null),
      ])

      // Jika API offline (kedua endpoint null/gagal), tetap pertahankan data lokal!
      if (!laporan && !expenses) {
        set({ transactions: loadLocalFinance(), isLoading: false })
        return
      }

      const pemasukanList: FinancialTransaction[] = (laporan || []).map((trx: ApiTransactionReceipt) => {
        const d = new Date(trx.tanggal)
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
        const d = new Date(exp.tanggal)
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

      // Pertahankan data lokal yang belum ada di backend
      const currentLocal = loadLocalFinance()
      const localOnly = currentLocal.filter(
        (loc) =>
          !loc.backendId &&
          !pemasukanList.some((p) => p.keterangan === loc.keterangan) &&
          !pengeluaranList.some((e) => e.keterangan === loc.keterangan)
      )

      const merged = [...pemasukanList, ...pengeluaranList, ...localOnly]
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
      set({ transactions: loadLocalFinance(), isLoading: false })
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

    // Selalu simpan di lokal terlebih dahulu agar data langsung tampil & persisten!
    const currentLocal = loadLocalFinance()
    const updated = [newTx, ...currentLocal].map((t, idx) => ({ ...t, no: idx + 1 }))
    saveLocalFinance(updated)
    set({ transactions: updated })

    try {
      await api.pengeluaran.create({
        keterangan: namaKegiatan,
        jumlah: nominal,
        tanggal: isoDate,
      })
      return true
    } catch (err) {
      console.warn('Backend API offline, pengeluaran tersimpan aman di lokal:', err)
      return false
    }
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

    const currentLocal = loadLocalFinance()
    const updated = [newTx, ...currentLocal].map((t, idx) => ({ ...t, no: idx + 1 }))
    saveLocalFinance(updated)
    set({ transactions: updated })
  },

  deleteExpense: async (id: string, backendId?: number) => {
    const currentLocal = loadLocalFinance()
    const updated = currentLocal
      .filter((tx) => tx.id !== id)
      .map((t, idx) => ({ ...t, no: idx + 1 }))
    saveLocalFinance(updated)
    set({ transactions: updated })

    if (backendId) {
      try {
        await api.pengeluaran.delete(backendId)
        return true
      } catch (err) {
        console.warn('Gagal menghapus pengeluaran di server:', err)
      }
    }
    return true
  },
}))
