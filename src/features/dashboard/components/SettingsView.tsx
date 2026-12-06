import { useState } from 'react'
import { CheckCircle2, Trash2, RefreshCw, Server, Database } from 'lucide-react'
import { useSettings } from '../hooks/useSettings'
import { useProductStore } from '../stores/useProductStore'
import { useTransactionStore } from '../stores/useTransactionStore'
import { useFinanceStore } from '../stores/useFinanceStore'
import { useDashboardStore } from '../stores/useDashboardStore'

export function SettingsView() {
  const { accountInfo, securityInfo } = useSettings()
  const [isCleaning, setIsCleaning] = useState(false)
  const [cleanNotice, setCleanNotice] = useState<string | null>(null)

  const apiUrl =
    import.meta.env.VITE_API_BASE_URL ||
    'https://toko-ulfa-production.up.railway.app/api'

  const handleClearLocalStorage = async () => {
    const ok = window.confirm(
      'Apakah Anda yakin ingin membersihkan semua cache data lokal di browser ini dan memuat ulang data murni dari Backend API?'
    )
    if (!ok) return

    setIsCleaning(true)
    setCleanNotice(null)

    try {
      // 1. Bersihkan localStorage modul bisnis
      localStorage.removeItem('udulfa_local_products')
      localStorage.removeItem('udulfa_local_completed_transactions_v1')
      localStorage.removeItem('udulfa_finance_records_v1')
      localStorage.removeItem('udulfa_local_expenses')

      // 2. Reset memori store
      useProductStore.getState().resetProducts()
      useTransactionStore.setState({
        cartItems: [],
        transactionCount: 0,
        completedTransactions: [],
      })
      useFinanceStore.getState().resetFinance()

      // 3. Sinkronisasi ulang data segar dari server backend API
      await Promise.allSettled([
        useProductStore.getState().fetchProducts(),
        useProductStore.getState().fetchCategories(),
        useTransactionStore.getState().fetchTransactions(),
        useFinanceStore.getState().fetchTransactions(),
        useDashboardStore.getState().fetchDashboardData(7),
      ])

      setCleanNotice(
        '✅ Penyimpanan lokal berhasil dibersihkan! Data telah disinkronkan langsung dari Backend API.'
      )
    } catch {
      setCleanNotice('⚠️ Penyimpanan lokal dibersihkan.')
    } finally {
      setIsCleaning(false)
    }
  }

  return (
    <div className="w-full h-full min-h-0 select-none overflow-y-auto space-y-5 lg:space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
        {/* 1. Kartu Informasi Akun */}
        <div className="bg-white rounded-[24px] p-6 sm:p-7 shadow-[0_4px_24px_rgba(103,62,232,0.04)] border border-purple-100/50 flex flex-col justify-between">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight mb-4">
              Informasi Akun
            </h3>

            <div className="divide-y divide-purple-50/80">
              {/* USERNAME */}
              <div className="flex items-center justify-between py-3.5 sm:py-4">
                <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
                  USERNAME
                </span>
                <span className="px-3.5 py-1.5 rounded-[10px] bg-[#f3edfd] text-[#673ee8] font-bold text-xs">
                  {accountInfo.username}
                </span>
              </div>

              {/* EMAIL AKUN */}
              <div className="flex items-center justify-between py-3.5 sm:py-4">
                <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
                  EMAIL AKUN
                </span>
                <span className="font-bold text-slate-800 text-xs sm:text-sm">
                  {accountInfo.email}
                </span>
              </div>

              {/* NOMOR WHATSAPP */}
              <div className="flex items-center justify-between py-3.5 sm:py-4">
                <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
                  NOMOR WHATSAPP
                </span>
                <span className="font-bold text-slate-800 text-xs sm:text-sm">
                  {accountInfo.whatsapp}
                </span>
              </div>

              {/* TANGGAL AKUN DIBUAT */}
              <div className="flex items-center justify-between py-3.5 sm:py-4">
                <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
                  TANGGAL AKUN DIBUAT
                </span>
                <span className="font-semibold text-slate-700 text-xs sm:text-sm">
                  {accountInfo.tanggalDibuat}
                </span>
              </div>

              {/* STATUS AKUN */}
              <div className="flex items-center justify-between py-3.5 sm:py-4">
                <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
                  STATUS AKUN
                </span>
                <span className="px-3 py-1 rounded-full bg-[#e6f9f0] text-[#059669] font-bold text-xs flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#059669]" />
                  <span>{accountInfo.statusAkun}</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Kartu Keamanan */}
        <div className="bg-white rounded-[24px] p-6 sm:p-7 shadow-[0_4px_24px_rgba(103,62,232,0.04)] border border-purple-100/50 flex flex-col justify-start">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight mb-4">
            Keamanan
          </h3>

          <div className="divide-y divide-purple-50/80">
            {/* PASSWORD */}
            <div className="flex items-center justify-between py-3.5 sm:py-4">
              <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
                PASSWORD
              </span>
              <div className="flex items-center gap-2">
                <span className="font-black text-slate-800 tracking-widest text-sm sm:text-base">
                  {securityInfo.passwordMasked}
                </span>
                {securityInfo.isVerified && (
                  <CheckCircle2 className="w-4 h-4 text-slate-400 stroke-[2]" />
                )}
              </div>
            </div>

            {/* TERAKHIR LOGIN */}
            <div className="flex items-center justify-between py-3.5 sm:py-4">
              <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
                TERAKHIR LOGIN
              </span>
              <span className="font-semibold text-slate-700 text-xs sm:text-sm">
                {securityInfo.terakhirLogin}
              </span>
            </div>

            {/* STATUS SESI */}
            <div className="flex items-center justify-between py-3.5 sm:py-4">
              <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
                STATUS SESI
              </span>
              <span className="px-3 py-1 rounded-full bg-[#f3edfd] text-[#673ee8] font-bold text-xs flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#673ee8]" />
                <span>{securityInfo.statusSesi}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Kartu Integrasi Backend API & Penyimpanan LocalStorage */}
      <div className="bg-white rounded-[24px] p-6 sm:p-7 shadow-[0_4px_24px_rgba(103,62,232,0.04)] border border-purple-100/50">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Database className="w-5 h-5 text-[#673ee8]" />
              <span>Integrasi Backend API &amp; Penyimpanan</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Semua data dummy telah dihapus. Sistem berkomunikasi langsung dengan server Backend API.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClearLocalStorage}
            disabled={isCleaning}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100/80 border border-rose-200 text-rose-700 font-bold text-xs transition-all active:scale-95 cursor-pointer disabled:opacity-50"
          >
            {isCleaning ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4 text-rose-600" />
            )}
            <span>Bersihkan Cache LocalStorage &amp; Sync Ulang</span>
          </button>
        </div>

        {cleanNotice && (
          <div className="mb-4 p-3 rounded-xl bg-purple-50 border border-purple-200 text-xs font-semibold text-purple-900 animate-in fade-in">
            {cleanNotice}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-purple-50">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-3">
            <Server className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Endpoint Backend API
              </p>
              <p className="text-xs font-mono font-medium text-slate-800 break-all mt-0.5">
                {apiUrl}
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-100 flex items-start gap-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
                Status Integrasi
              </p>
              <p className="text-xs font-semibold text-emerald-950 mt-0.5">
                Aktif &amp; Terhubung (Mode Murni Tanpa Data Dummy)
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SettingsView
