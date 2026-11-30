import { useMemo } from 'react'
import { ReceiptText, ChevronRight } from 'lucide-react'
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
  const completedTransactions = useTransactionStore(
    (state) => state.completedTransactions
  )

  const receipts: ReceiptItem[] = useMemo(() => {
    return completedTransactions.slice(0, 3).map((r) => ({
      id: r.transactionNumber || r.id,
      itemsSummary:
        r.items && r.items.length > 0
          ? `${r.items.length} Barang (${r.items[0].name}${r.items.length > 1 ? ', ...' : ''})`
          : 'Transaksi Kasir POS',
      time: r.time,
      amount: `Rp ${Number(r.totalBayar).toLocaleString('id-ID')}`,
      method: r.paymentMethod || 'Tunai',
    }))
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

      {/* Table Content */}
      <div className="flex-1 min-h-0 flex flex-col justify-between overflow-hidden">
        {/* Table Head */}
        <div className="grid grid-cols-12 text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-100 px-1 shrink-0">
          <div className="col-span-4">No. Struk</div>
          <div className="col-span-3 text-center">Waktu</div>
          <div className="col-span-3 text-right">Nominal</div>
          <div className="col-span-2 text-right">Metode</div>
        </div>

        {/* Rows */}
        <div className="divide-y divide-slate-100/80 flex-1 flex flex-col justify-center">
          {receipts.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400 font-medium">
              Belum ada riwayat transaksi
            </div>
          ) : (
            receipts.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-12 items-center py-2 px-1 hover:bg-[#faf8fe] rounded-[10px] transition-colors"
              >
                <div className="col-span-4 pr-1 min-w-0">
                  <p className="text-xs font-bold text-slate-800 leading-tight truncate">
                    {item.id}
                  </p>
                  <p className="text-[10px] text-slate-400 font-medium truncate mt-0.5">
                    {item.itemsSummary}
                  </p>
                </div>

                <div className="col-span-3 text-center text-xs font-medium text-slate-500 whitespace-nowrap">
                  {item.time}
                </div>

                <div className="col-span-3 text-right text-xs font-bold text-[#673ee8] whitespace-nowrap">
                  {item.amount}
                </div>

                <div className="col-span-2 text-right">
                  <span className="inline-block px-2 sm:px-2.5 py-0.5 rounded-[15px] bg-[#f4effe] text-[#673ee8] text-[9.5px] sm:text-[11px] font-semibold whitespace-nowrap">
                    {item.method}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Footer Link: Background Putih Responsif */}
      <div className="flex items-center justify-end pt-2 sm:pt-2.5 shrink-0 border-t border-purple-100/40">
        <button
          type="button"
          onClick={onViewAll}
          className="bg-white hover:bg-purple-50/80 border border-purple-200/90 hover:border-[#673ee8] text-xs font-bold text-[#673ee8] hover:text-[#5229c9] px-3.5 py-1.5 rounded-full shadow-xs flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
        >
          <span>Lihat Semua Struk</span>
          <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
        </button>
      </div>
    </div>
  )
}

export default TransactionReceiptHistory
