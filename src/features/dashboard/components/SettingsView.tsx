import { CheckCircle2, Pencil, X, AlertCircle } from 'lucide-react'
import { useSettings } from '../hooks/useSettings'

export function SettingsView() {
  const {
    accountInfo,
    securityInfo,
    isLoadingProfile,
    toastMessage,
    isEditingProfile,
    profileNama,
    setProfileNama,
    profileEmail,
    setProfileEmail,
    profileNoWa,
    setProfileNoWa,
    profileOldPw,
    setProfileOldPw,
    profileNewPw,
    setProfileNewPw,
    profileErrors,
    handleOpenEditProfile,
    handleCancelEditProfile,
    handleSubmitProfile,
  } = useSettings()

  return (
    <div className="w-full h-full min-h-0 select-none overflow-y-auto pb-4">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 animate-in fade-in zoom-in-95 duration-150">
          <div className="bg-slate-900/90 backdrop-blur-md text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-[12px] shadow-xl flex items-center gap-2 border border-slate-700/50">
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
        {/* 1. Kartu Informasi Akun Admin & Edit Profil (PUT /api/auth/profile) */}
        <div className="bg-white rounded-[24px] p-6 sm:p-7 shadow-[0_4px_24px_rgba(103,62,232,0.04)] border border-purple-100/50 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                {isEditingProfile ? 'Edit Profil Admin' : 'Informasi Akun'}
              </h3>
              {!isEditingProfile ? (
                <button
                  type="button"
                  onClick={handleOpenEditProfile}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#f3edfd] hover:bg-[#e8ddfb] text-[#673ee8] font-bold text-xs transition-all cursor-pointer active:scale-95"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit Profil</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCancelEditProfile}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[10px] text-slate-500 hover:bg-slate-100 font-semibold text-xs cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Batal</span>
                </button>
              )}
            </div>

            {!isEditingProfile ? (
              <div className="divide-y divide-purple-50/80">
                {/* NAMA */}
                <div className="flex items-center justify-between py-3 sm:py-3.5">
                  <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
                    NAMA LENGKAP
                  </span>
                  <span className="font-bold text-slate-800 text-xs sm:text-sm">
                    {accountInfo.nama}
                  </span>
                </div>

                {/* USERNAME */}
                <div className="flex items-center justify-between py-3 sm:py-3.5">
                  <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
                    USERNAME
                  </span>
                  <span className="px-3.5 py-1 rounded-[10px] bg-[#f3edfd] text-[#673ee8] font-bold text-xs">
                    {accountInfo.username}
                  </span>
                </div>

                {/* EMAIL AKUN */}
                <div className="flex items-center justify-between py-3 sm:py-3.5">
                  <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
                    EMAIL AKUN
                  </span>
                  <span className="font-bold text-slate-800 text-xs sm:text-sm break-all text-right pl-2">
                    {accountInfo.email}
                  </span>
                </div>

                {/* NOMOR WHATSAPP */}
                <div className="flex items-center justify-between py-3 sm:py-3.5">
                  <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
                    NOMOR WHATSAPP
                  </span>
                  <span className="font-bold text-slate-800 text-xs sm:text-sm">
                    {accountInfo.whatsapp}
                  </span>
                </div>

                {/* STATUS AKUN / ROLE */}
                <div className="flex items-center justify-between py-3 sm:py-3.5">
                  <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
                    STATUS AKUN
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#e6f9f0] text-[#059669] font-bold text-xs flex items-center gap-1.5 capitalize">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#059669]" />
                    <span>{accountInfo.statusAkun}</span>
                  </span>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitProfile} className="space-y-3" noValidate>
                {profileErrors.general && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-[10px] border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                    <span>{profileErrors.general}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    value={profileNama}
                    onChange={(e) => setProfileNama(e.target.value)}
                    placeholder="Masukkan nama lengkap"
                    className={`w-full px-3 py-2 text-xs sm:text-sm rounded-[12px] bg-[#fcfaff] border outline-none transition-all ${
                      profileErrors.nama
                        ? 'border-rose-400 focus:border-rose-500'
                        : 'border-purple-100/80 focus:border-[#673ee8] focus:bg-white'
                    }`}
                  />
                  {profileErrors.nama && (
                    <p className="text-[11px] text-rose-600 mt-1 font-medium">
                      {profileErrors.nama}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      placeholder="email@domain.com"
                      className={`w-full px-3 py-2 text-xs sm:text-sm rounded-[12px] bg-[#fcfaff] border outline-none transition-all ${
                        profileErrors.email
                          ? 'border-rose-400 focus:border-rose-500'
                          : 'border-purple-100/80 focus:border-[#673ee8] focus:bg-white'
                      }`}
                    />
                    {profileErrors.email && (
                      <p className="text-[11px] text-rose-600 mt-1 font-medium">
                        {profileErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nomor WhatsApp (OTP)
                    </label>
                    <input
                      type="tel"
                      value={profileNoWa}
                      onChange={(e) => setProfileNoWa(e.target.value)}
                      placeholder="0812xxxxxxxx"
                      className={`w-full px-3 py-2 text-xs sm:text-sm rounded-[12px] bg-[#fcfaff] border outline-none transition-all ${
                        profileErrors.no_wa
                          ? 'border-rose-400 focus:border-rose-500'
                          : 'border-purple-100/80 focus:border-[#673ee8] focus:bg-white'
                      }`}
                    />
                    {profileErrors.no_wa && (
                      <p className="text-[11px] text-rose-600 mt-1 font-medium">
                        {profileErrors.no_wa}
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-purple-50">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Ganti Kata Sandi (Opsional)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <input
                        type="password"
                        value={profileOldPw}
                        onChange={(e) => setProfileOldPw(e.target.value)}
                        placeholder="Kata sandi lama"
                        className={`w-full px-3 py-2 text-xs sm:text-sm rounded-[12px] bg-[#fcfaff] border outline-none transition-all ${
                          profileErrors.password_lama
                            ? 'border-rose-400 focus:border-rose-500'
                            : 'border-purple-100/80 focus:border-[#673ee8] focus:bg-white'
                        }`}
                      />
                      {profileErrors.password_lama && (
                        <p className="text-[11px] text-rose-600 mt-1 font-medium">
                          {profileErrors.password_lama}
                        </p>
                      )}
                    </div>
                    <div>
                      <input
                        type="password"
                        value={profileNewPw}
                        onChange={(e) => setProfileNewPw(e.target.value)}
                        placeholder="Kata sandi baru (min. 8)"
                        className={`w-full px-3 py-2 text-xs sm:text-sm rounded-[12px] bg-[#fcfaff] border outline-none transition-all ${
                          profileErrors.password_baru
                            ? 'border-rose-400 focus:border-rose-500'
                            : 'border-purple-100/80 focus:border-[#673ee8] focus:bg-white'
                        }`}
                      />
                      {profileErrors.password_baru && (
                        <p className="text-[11px] text-rose-600 mt-1 font-medium">
                          {profileErrors.password_baru}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={handleCancelEditProfile}
                    className="px-4 py-2 rounded-[12px] border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold text-xs cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isLoadingProfile}
                    className="px-4 py-2 rounded-[12px] bg-[#673ee8] hover:bg-[#582bc4] text-white font-bold text-xs shadow-sm cursor-pointer disabled:opacity-60"
                  >
                    {isLoadingProfile ? 'Menyimpan...' : 'Simpan Profil'}
                  </button>
                </div>
              </form>
            )}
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
    </div>
  )
}

export default SettingsView
