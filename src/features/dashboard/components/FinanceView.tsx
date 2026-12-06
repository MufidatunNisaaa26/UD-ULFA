import { useState } from 'react'
import {
  Search,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  Clock,
  Pencil,
  Trash2,
  ReceiptText,
  PlusCircle,
} from 'lucide-react'
import { useFinance } from '../hooks/useFinance'

export function FinanceView() {
  const {
    searchQuery,
    setSearchQuery,
    filteredTransactions,
    editingExpense,
    namaKegiatan,
    setNamaKegiatan,
    tanggal,
    setTanggal,
    waktuRealtime,
    nominalInput,
    handleNominalChange,
    formErrors,
    toastMessage,
    handleStartEditExpense,
    handleCancelEditExpense,
    handleSubmitExpense,
    handleDeleteExpense,
    totalPemasukan,
    totalPengeluaran,
  } = useFinance()

  const [mobileTab, setMobileTab] = useState<'riwayat' | 'input'>('riwayat')

  return (
    <div className="w-full h-full min-h-0 flex flex-col gap-3 select-none pb-1 relative overflow-hidden">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 animate-in fade-in zoom-in-95 duration-150">
          <div className="bg-slate-900/90 backdrop-blur-md text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-[12px] shadow-xl flex items-center gap-2 border border-slate-700/50">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* Switcher Tab Khusus Tampilan Mobile & Tablet (< lg) */}
      <div className="flex lg:hidden items-center p-1 bg-white rounded-[15px] border border-purple-100/70 shadow-2xs shrink-0">
        <button
          type="button"
          onClick={() => setMobileTab('riwayat')}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-[12px] transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            mobileTab === 'riwayat'
              ? 'bg-[#673ee8] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ReceiptText className="w-3.5 h-3.5" />
          <span>Riwayat Transaksi</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/10">
            {filteredTransactions.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('input')}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-[12px] transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            mobileTab === 'input'
              ? 'bg-[#673ee8] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Input &amp; Ringkasan</span>
        </button>
      </div>

      {/* Container Utama: 2 Kolom di Desktop, Tab di Mobile */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-3.5 sm:gap-4 overflow-hidden">
        {/* 1. Kolom Kiri: Riwayat Transaksi Keuangan */}
        <div
          className={`flex-1 bg-white rounded-[20px] p-4 sm:p-5 shadow-[0_4px_24px_rgba(103,62,232,0.04)] border border-purple-100/50 flex-col min-h-0 overflow-hidden ${
            mobileTab === 'riwayat' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Header Bar: Judul & Search Input */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 shrink-0">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              Riwayat Transaksi Keuangan
            </h3>

            <div className="relative w-full sm:w-64 md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari mutasi, barang, nota..."
                className="w-full pl-9 pr-4 py-2 text-xs rounded-[15px] bg-[#faf8fe] border border-purple-100/80 focus:outline-none focus:border-[#673ee8] focus:bg-white text-slate-800 placeholder:text-slate-400 transition-all"
              />
            </div>
          </div>

          {/* Area Scroll Tabel Transaksi: Mendukung Scroll Vertikal & Horizontal untuk Semua Atribut */}
          {filteredTransactions.length === 0 ? (
            <div className="h-full flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#faf8fe] rounded-[15px] border border-purple-100/60 my-1">
              <div className="w-12 h-12 rounded-[15px] bg-[#f0e9fd] text-[#673ee8] flex items-center justify-center mb-3 shadow-2xs">
                <ReceiptText className="w-6 h-6 stroke-[1.8]" />
              </div>
              <p className="text-sm sm:text-base font-bold text-slate-800">
                {searchQuery
                  ? 'Transaksi keuangan tidak ditemukan'
                  : 'Belum ada riwayat transaksi keuangan'}
              </p>
              <p className="text-xs text-slate-400 mt-1 max-w-sm">
                {searchQuery
                  ? 'Coba gunakan kata kunci lain untuk mencari mutasi keuangan'
                  : 'Mutasi transaksi kasir dan pengeluaran manual akan tercatat di sini'}
              </p>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-3 px-3.5 py-1.5 rounded-[10px] bg-[#673ee8] text-white text-xs font-semibold cursor-pointer shadow-xs active:scale-95 transition-all"
                >
                  Reset Pencarian
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto overflow-y-auto flex-1 min-h-0 pr-1">
              <table className="w-full min-w-[560px] text-left text-xs border-collapse">
                <thead className="sticky top-0 z-10 bg-white">
                  <tr className="bg-[#f0e9fd] text-[#673ee8] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider">
                    <th className="py-3 px-2.5 text-center w-12 rounded-l-[12px]">NO.</th>
                    <th className="py-3 px-3 w-40 text-left">TANGGAL WAKTU</th>
                    <th className="py-3 px-3 text-left">KETERANGAN</th>
                    <th className="py-3 px-3 w-28 text-center">KATEGORI</th>
                    <th className="py-3 px-3 w-32 text-right">NOMINAL</th>
                    <th className="py-3 px-2 text-center w-16 rounded-r-[12px]">AKSI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100/80">
                  {filteredTransactions.map((trx) => {
                    const isPemasukan = trx.kategori === 'Pemasukan'

                    return (
                      <tr
                        key={trx.id || trx.no}
                        className="hover:bg-[#faf8fe] transition-colors group"
                      >
                        {/* NO */}
                        <td className="py-3 px-2.5 text-center text-slate-500 font-medium w-12">
                          {trx.no}
                        </td>

                        {/* TANGGAL WAKTU */}
                        <td className="py-3 px-3 w-40 text-left text-slate-600 font-medium text-xs whitespace-nowrap">
                          {trx.tanggalWaktu}
                        </td>

                        {/* KETERANGAN */}
                        <td className="py-3 px-3 text-left font-bold text-slate-900 text-xs sm:text-[13px] leading-tight">
                          {trx.keterangan}
                        </td>

                        {/* KATEGORI */}
                        <td className="py-3 px-3 w-28 text-center whitespace-nowrap">
                          <span
                            className={`inline-block px-3 py-1 rounded-[15px] text-[11px] font-semibold ${
                              isPemasukan
                                ? 'bg-[#d1fae5]/80 text-[#047857]'
                                : 'bg-[#ffe4e6] text-[#b91c1c]'
                            }`}
                          >
                            {trx.kategori}
                          </span>
                        </td>

                        {/* NOMINAL */}
                        <td className="py-3 px-3 w-32 text-right font-black text-xs sm:text-[14px] whitespace-nowrap">
                          <span
                            className={
                              isPemasukan ? 'text-[#059669]' : 'text-[#b91c1c]'
                            }
                          >
                            {isPemasukan ? '+ ' : '- '}Rp{' '}
                            {trx.nominal.toLocaleString('id-ID')}
                          </span>
                        </td>

                        {/* AKSI EDIT & HAPUS (Hanya untuk pengeluaran) */}
                        <td className="py-3 px-2 text-center w-16">
                          {!isPemasukan && (
                            <div className="flex items-center justify-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  handleStartEditExpense(trx)
                                  setMobileTab('input')
                                }}
                                title="Edit Pengeluaran"
                                className="p-1 rounded-[8px] text-slate-400 hover:text-[#673ee8] hover:bg-purple-50 transition-all opacity-80 group-hover:opacity-100 cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteExpense(trx.id, trx.backendId)}
                                title="Hapus Pengeluaran"
                                className="p-1 rounded-[8px] text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all opacity-80 group-hover:opacity-100 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* 2. Kolom Kanan: Input Pengeluaran & Ringkasan Hari Ini */}
        <div
          className={`w-full lg:w-80 xl:w-[350px] shrink-0 bg-white rounded-[20px] p-4 sm:p-5 border border-purple-100/50 shadow-[0_4px_24px_rgba(103,62,232,0.04)] flex-col justify-between min-h-0 overflow-y-auto ${
            mobileTab === 'input' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Form Input / Edit Pengeluaran */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                {editingExpense ? 'Edit Pengeluaran' : 'Input Pengeluaran'}
              </h3>
              {editingExpense && (
                <button
                  type="button"
                  onClick={handleCancelEditExpense}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 px-2 py-1 rounded-lg hover:bg-slate-100 cursor-pointer transition-colors"
                >
                  Batal
                </button>
              )}
            </div>

            <form onSubmit={handleSubmitExpense} className="space-y-3">
              {/* Field: Nama Kegiatan / Keperluan */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nama Kegiatan / Keperluan
                </label>
                <input
                  type="text"
                  value={namaKegiatan}
                  onChange={(e) => setNamaKegiatan(e.target.value)}
                  placeholder="Contoh: Belanja ATK, Listrik, dll"
                  className={`w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-[14px] bg-[#fcfaff] border text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white transition-all ${
                    formErrors.namaKegiatan
                      ? 'border-rose-400 focus:border-rose-500'
                      : 'border-purple-100/80 focus:border-[#673ee8]'
                  }`}
                />
                {formErrors.namaKegiatan && (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">
                    {formErrors.namaKegiatan}
                  </p>
                )}
              </div>

              {/* Field: Tanggal */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Tanggal
                </label>
                <input
                  type="text"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  placeholder="09/11/2026"
                  className={`w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-[14px] bg-[#fcfaff] border text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white transition-all ${
                    formErrors.tanggal
                      ? 'border-rose-400 focus:border-rose-500'
                      : 'border-purple-100/80 focus:border-[#673ee8]'
                  }`}
                />
                {formErrors.tanggal && (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">
                    {formErrors.tanggal}
                  </p>
                )}
              </div>

              {/* Field: Waktu (Realtime Read Only) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Waktu
                  </label>
                  <span className="text-[10px] font-bold text-[#673ee8] bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100/80">
                    Realtime • Read Only
                  </span>
                </div>
                <div className="relative">
                  <Clock className="w-4 h-4 text-purple-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    readOnly
                    value={waktuRealtime}
                    tabIndex={-1}
                    className="w-full pl-9 pr-3.5 py-2.5 text-xs sm:text-sm font-semibold rounded-[14px] bg-[#f8f5fe] border border-purple-100/80 text-slate-700 cursor-default select-none focus:outline-none"
                  />
                </div>
              </div>

              {/* Field: Nominal (Rp) */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nominal (Rp)
                </label>
                <div
                  className={`w-full px-3.5 py-2.5 rounded-[14px] bg-[#fcfaff] border flex items-center transition-all ${
                    formErrors.nominal
                      ? 'border-rose-400 focus-within:border-rose-500'
                      : 'border-purple-100/80 focus-within:border-[#673ee8]'
                  } focus-within:bg-white`}
                >
                  <span className="text-xs sm:text-sm font-bold text-slate-400 mr-2">Rp</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={nominalInput}
                    onChange={(e) => handleNominalChange(e.target.value)}
                    placeholder="0"
                    className="w-full text-xs sm:text-sm font-extrabold text-slate-800 outline-none bg-transparent"
                  />
                </div>
                {formErrors.nominal && (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">
                    {formErrors.nominal}
                  </p>
                )}
              </div>

              {/* Tombol Simpan / Update Pengeluaran */}
              <button
                type="submit"
                className="w-full py-2.5 sm:py-3 rounded-[14px] bg-[#673ee8] hover:bg-[#582bc4] active:scale-[0.98] text-white text-xs sm:text-sm font-bold shadow-md shadow-purple-600/20 cursor-pointer transition-all mt-1"
              >
                {editingExpense ? 'Simpan Perubahan' : 'Simpan Pengeluaran'}
              </button>
            </form>
          </div>

          {/* Ringkasan Hari Ini: Proporsional & Rapi */}
          <div className="pt-3 border-t border-slate-100 mt-2.5">
            <p className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 px-0.5">
              Ringkasan Keuangan
            </p>

            <div className="space-y-2">
              {/* Kartu Pemasukan */}
              <div className="bg-[#fcfaff] hover:bg-[#f8f5fe] border border-purple-100/80 rounded-[15px] p-2.5 sm:p-3 flex items-center justify-between transition-all shadow-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-[10px] bg-[#e6f9f0] text-[#059669] flex items-center justify-center shrink-0">
                    <TrendingUp className="w-4 h-4 stroke-[2.2]" />
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                    Total Pemasukan
                  </span>
                </div>
                <span className="text-xs sm:text-sm font-black text-[#059669] tracking-tight whitespace-nowrap pl-2">
                  Rp {totalPemasukan.toLocaleString('id-ID')}
                </span>
              </div>

              {/* Kartu Pengeluaran */}
              <div className="bg-[#fcfaff] hover:bg-[#f8f5fe] border border-purple-100/80 rounded-[15px] p-2.5 sm:p-3 flex items-center justify-between transition-all shadow-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-[10px] bg-[#feeef0] text-[#b91c1c] flex items-center justify-center shrink-0">
                    <TrendingDown className="w-4 h-4 stroke-[2.2]" />
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                    Total Pengeluaran
                  </span>
                </div>
                <span className="text-xs sm:text-sm font-black text-[#b91c1c] tracking-tight whitespace-nowrap pl-2">
                  Rp {totalPengeluaran.toLocaleString('id-ID')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FinanceView
