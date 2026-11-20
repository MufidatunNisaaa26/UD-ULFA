import { useState, useEffect } from 'react'
import { ReceiptText, ChevronRight } from 'lucide-react'
import { api } from '../../../services/api'
import { useTransactionStore } from '../stores/useTransactionStore'

interface TransactionReceiptHistoryProps {
  onViewAll?: () => void
}

interface ReceiptItem {
  id: string
  itemsSummary: string
  time: string
  amount: string
  method: string
}

export function TransactionReceiptHistory({
  onViewAll,
}: TransactionReceiptHistoryProps) {
  const { completedTransactions } = useTransactionStore()
  const [receipts, setReceipts] = useState<ReceiptItem[]>([])

  useEffect(() => {
    let isMounted = true

    api.transaksi
      .getLaporan()
      .then((data) => {
        if (!isMounted) return
        if (Array.isArray(data) && data.length > 0) {
          const mapped = data.slice(0, 3).map((r) => {
            const d = new Date(r.tanggal)
            const time = d.toLocaleTimeString('id-ID', {
              hour: '2-digit',
              minute: '2-digit',
            })
            return {
              id: r.no_transaksi,
              itemsSummary: 'Transaksi Kasir POS',
              time,
              amount: `Rp ${Number(r.total_harga).toLocaleString('id-ID')}`,
              method: r.metode_pembayaran || 'Tunai',
            }
          })
          setReceipts(mapped)
        } else {
          fallbackLocal()
        }
      })
      .catch(() => {
        if (!isMounted) return
        fallbackLocal()
      })

    function fallbackLocal() {
      const mapped = completedTransactions.slice(0, 3).map((r) => ({
        id: r.transactionNumber || r.id,
        itemsSummary:
          r.items && r.items.length > 0
            ? `${r.items.length} Barang (${r.items[0].name}${r.items.length > 1 ? ', ...' : ''})`
            : 'Transaksi Kasir POS',
        time: r.time,
        amount: `Rp ${Number(r.totalBayar).toLocaleString('id-ID')}`,
        method: r.paymentMethod || 'Tunai',
      }))
      setReceipts(mapped)
    }

    return () => {
      isMounted = false
    }
  }, [completedTransactions])

  return (
    <div className="bg-white rounded-[15px] p-3.5 sm:p-5 lg:p-4 shadow-[0_4px_24px_rgba(103,62,232,0.04)] border border-purple-100/40 flex flex-col justify-between h-full select-none overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-2 sm:mb-3">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-[15px] bg-[#f2ecfd] text-[#673ee8] flex items-center justify-center shrink-0">
            <ReceiptText className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
          </div>
          <h3 className="text-sm sm:text-base font-bold text-[#1e153b] tracking-tight">
            Riwayat Struk Transaksi
          </h3>
        </div>
      </div>

      {/* Konten Daftar Struk Ringkas */}
      <div className="flex-1 min-h-0 flex flex-col justify-center gap-2 overflow-hidden">
        {receipts.length > 0 ? (
          receipts.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-2.5 sm:p-3 bg-[#faf8fe] rounded-[15px] border border-purple-100/60 hover:bg-[#f3edfd] transition-colors"
            >
              <div className="grid grid-cols-12 items-center w-full gap-2">
                {/* ID Struk */}
                <span className="col-span-4 font-bold text-xs sm:text-sm text-slate-800 truncate">
                  {item.id}
                </span>

                {/* Jam */}
                <span className="col-span-3 text-center text-xs text-slate-500 whitespace-nowrap">
                  {item.time}
                </span>

                {/* Total Bayar */}
                <span className="col-span-3 text-right font-bold text-xs sm:text-sm text-[#673ee8] whitespace-nowrap">
                  {item.amount}
                </span>

                {/* Metode Pembayaran */}
                <div className="col-span-2 flex justify-end">
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-100/80 text-[#673ee8] border border-purple-200/50 whitespace-nowrap">
                    {item.method}
                  </span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-4 text-center">
            <p className="text-xs sm:text-sm font-semibold text-slate-600">
              Belum ada transaksi struk
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Transaksi kasir yang selesai akan tercatat di sini
            </p>
          </div>
        )}
      </div>

      {/* Footer: Tombol Lihat Semua */}
      <div className="pt-2 sm:pt-3 border-t border-purple-100/40 mt-1">
        <button
          type="button"
          onClick={onViewAll}
          className="w-full flex items-center justify-between text-xs sm:text-sm font-semibold text-[#673ee8] hover:text-[#5227cc] transition-colors group cursor-pointer"
        >
          <span>Lihat Semua Struk</span>
          <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </button>
      </div>
    </div>
  )
}
