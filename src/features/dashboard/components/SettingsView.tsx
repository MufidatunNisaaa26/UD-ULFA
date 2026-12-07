import {
  CheckCircle2,
  Trash2,
  RefreshCw,
  Server,
  Database,
  Pencil,
  Users,
  UserPlus,
  X,
  AlertCircle,
} from 'lucide-react'
import { useSettings } from '../hooks/useSettings'

export function SettingsView() {
  const {
    accountInfo,
    securityInfo,
    users,
    isAdmin,
    isLoadingProfile,
    isLoadingUsers,
    toastMessage,
    isCleaning,
    cleanNotice,
    handleClearLocalStorage,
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
    userFormMode,
    editingUser,
    userUsername,
    setUserUsername,
    userNama,
    setUserNama,
    userEmail,
    setUserEmail,
    userNoWa,
    setUserNoWa,
    userRole,
    setUserRole,
    userPassword,
    setUserPassword,
    userErrors,
    handleOpenCreateUser,
    handleOpenEditUser,
    handleCancelUserForm,
    handleSubmitUserForm,
    handleDeleteUser,
  } = useSettings()

  const apiUrl =
    import.meta.env.VITE_API_BASE_URL ||
    'https://toko-ulfa-production.up.railway.app/api'

  return (
    <div className="w-full h-full min-h-0 select-none overflow-y-auto space-y-5 lg:space-y-6 pb-4">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 animate-in fade-in zoom-in-95 duration-150">
          <div className="bg-slate-900/90 backdrop-blur-md text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-[12px] shadow-xl flex items-center gap-2 border border-slate-700/50">
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
        {/* 1. Kartu Informasi Akun & Edit Profil (PUT /api/auth/profile) */}
        <div className="bg-white rounded-[24px] p-6 sm:p-7 shadow-[0_4px_24px_rgba(103,62,232,0.04)] border border-purple-100/50 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                {isEditingProfile ? 'Edit Profil Akun' : 'Informasi Akun'}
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
                    ROLE / STATUS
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
                      placeholder="0857xxxxxxxx"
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

            {/* OTP WHATSAPP */}
            <div className="flex items-center justify-between py-3.5 sm:py-4">
              <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
                OTP WHATSAPP (FONNTE)
              </span>
              <span className="px-3 py-1 rounded-full bg-[#e6f9f0] text-[#059669] font-bold text-xs flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#059669]" />
                <span>Aktif</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Manajemen User / Kasir (Khusus Admin — GET/POST/PUT/DELETE /api/users) */}
      {isAdmin && (
        <div className="bg-white rounded-[24px] p-6 sm:p-7 shadow-[0_4px_24px_rgba(103,62,232,0.04)] border border-purple-100/50 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <Users className="w-5 h-5 text-[#673ee8]" />
                <span>Manajemen User &amp; Kasir</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Kelola akun admin dan kasir beserta nomor WhatsApp masing-masing untuk OTP lupa password.
              </p>
            </div>

            {userFormMode === 'closed' && (
              <button
                type="button"
                onClick={handleOpenCreateUser}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[12px] bg-[#673ee8] hover:bg-[#582bc4] text-white font-bold text-xs shadow-sm cursor-pointer transition-all active:scale-95 shrink-0"
              >
                <UserPlus className="w-4 h-4" />
                <span>Tambah User</span>
              </button>
            )}
          </div>

          {/* Form Tambah / Edit User */}
          {userFormMode !== 'closed' && (
            <form
              onSubmit={handleSubmitUserForm}
              className="p-4 sm:p-5 rounded-[16px] bg-[#faf8fe] border border-purple-100 space-y-3"
              noValidate
            >
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-[#1e153b]">
                  {userFormMode === 'create'
                    ? 'Tambah Akun User Baru'
                    : `Edit Akun: ${editingUser?.username}`}
                </h4>
                <button
                  type="button"
                  onClick={handleCancelUserForm}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Batal
                </button>
              </div>

              {userErrors.general && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-[10px] border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                  <span>{userErrors.general}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {userFormMode === 'create' && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Username
                    </label>
                    <input
                      type="text"
                      value={userUsername}
                      onChange={(e) => setUserUsername(e.target.value)}
                      placeholder="contoh: kasir1"
                      className={`w-full px-3 py-2 text-xs sm:text-sm rounded-[12px] bg-white border outline-none ${
                        userErrors.username
                          ? 'border-rose-400'
                          : 'border-purple-100 focus:border-[#673ee8]'
                      }`}
                    />
                    {userErrors.username && (
                      <p className="text-[11px] text-rose-600 mt-1 font-medium">
                        {userErrors.username}
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    value={userNama}
                    onChange={(e) => setUserNama(e.target.value)}
                    placeholder="Nama kasir/admin"
                    className={`w-full px-3 py-2 text-xs sm:text-sm rounded-[12px] bg-white border outline-none ${
                      userErrors.nama
                        ? 'border-rose-400'
                        : 'border-purple-100 focus:border-[#673ee8]'
                    }`}
                  />
                  {userErrors.nama && (
                    <p className="text-[11px] text-rose-600 mt-1 font-medium">
                      {userErrors.nama}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nomor WhatsApp (OTP)
                  </label>
                  <input
                    type="tel"
                    value={userNoWa}
                    onChange={(e) => setUserNoWa(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    className={`w-full px-3 py-2 text-xs sm:text-sm rounded-[12px] bg-white border outline-none ${
                      userErrors.no_wa
                        ? 'border-rose-400'
                        : 'border-purple-100 focus:border-[#673ee8]'
                    }`}
                  />
                  {userErrors.no_wa && (
                    <p className="text-[11px] text-rose-600 mt-1 font-medium">
                      {userErrors.no_wa}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email (Opsional)
                  </label>
                  <input
                    type="email"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    placeholder="email@domain.com"
                    className={`w-full px-3 py-2 text-xs sm:text-sm rounded-[12px] bg-white border outline-none ${
                      userErrors.email
                        ? 'border-rose-400'
                        : 'border-purple-100 focus:border-[#673ee8]'
                    }`}
                  />
                  {userErrors.email && (
                    <p className="text-[11px] text-rose-600 mt-1 font-medium">
                      {userErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Role
                  </label>
                  <select
                    value={userRole}
                    onChange={(e) =>
                      setUserRole(e.target.value as 'admin' | 'kasir')
                    }
                    className="w-full px-3 py-2 text-xs sm:text-sm rounded-[12px] bg-white border border-purple-100 focus:border-[#673ee8] outline-none"
                  >
                    <option value="kasir">Kasir</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {userFormMode === 'create'
                      ? 'Kata Sandi (min. 8)'
                      : 'Kata Sandi Baru (opsional)'}
                  </label>
                  <input
                    type="password"
                    value={userPassword}
                    onChange={(e) => setUserPassword(e.target.value)}
                    placeholder={
                      userFormMode === 'create'
                        ? 'Minimal 8 karakter'
                        : 'Kosongkan jika tetap'
                    }
                    className={`w-full px-3 py-2 text-xs sm:text-sm rounded-[12px] bg-white border outline-none ${
                      userErrors.password
                        ? 'border-rose-400'
                        : 'border-purple-100 focus:border-[#673ee8]'
                    }`}
                  />
                  {userErrors.password && (
                    <p className="text-[11px] text-rose-600 mt-1 font-medium">
                      {userErrors.password}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCancelUserForm}
                  className="px-4 py-2 rounded-[12px] border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 font-semibold text-xs cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isLoadingUsers}
                  className="px-4 py-2 rounded-[12px] bg-[#673ee8] hover:bg-[#582bc4] text-white font-bold text-xs shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {isLoadingUsers
                    ? 'Menyimpan...'
                    : userFormMode === 'create'
                    ? 'Simpan User'
                    : 'Simpan Perubahan User'}
                </button>
              </div>
            </form>
          )}

          {/* Tabel Daftar User */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#f0e9fd] text-[#673ee8] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-2.5 px-3 rounded-l-[12px]">USERNAME</th>
                  <th className="py-2.5 px-3">NAMA</th>
                  <th className="py-2.5 px-3">NO. WHATSAPP</th>
                  <th className="py-2.5 px-3">EMAIL</th>
                  <th className="py-2.5 px-3 text-center">ROLE</th>
                  <th className="py-2.5 px-3 text-center rounded-r-[12px]">AKSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-slate-400">
                      {isLoadingUsers
                        ? 'Memuat daftar akun...'
                        : 'Belum ada data user.'}
                    </td>
                  </tr>
                ) : (
                  users.map((u) => {
                    const isSelf = u.username === accountInfo.username
                    return (
                      <tr key={u.id} className="hover:bg-[#faf8fe] transition-colors">
                        <td className="py-3 px-3 font-bold text-[#673ee8]">
                          {u.username}
                          {isSelf && (
                            <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-purple-100 text-purple-700 font-semibold">
                              Anda
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-800">
                          {u.nama}
                        </td>
                        <td className="py-3 px-3 text-slate-600 font-mono text-[11px]">
                          {u.no_wa || '-'}
                        </td>
                        <td className="py-3 px-3 text-slate-600">
                          {u.email || '-'}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize ${
                              u.role === 'admin'
                                ? 'bg-[#f3edfd] text-[#673ee8]'
                                : 'bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleOpenEditUser(u)}
                              title={`Edit User ${u.username}`}
                              className="p-1.5 rounded-[8px] text-slate-500 hover:text-[#673ee8] hover:bg-purple-50 cursor-pointer transition-colors"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            {!isSelf && (
                              <button
                                type="button"
                                onClick={() => handleDeleteUser(u)}
                                title={`Hapus User ${u.username}`}
                                className="p-1.5 rounded-[8px] text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. Kartu Integrasi Backend API & Penyimpanan LocalStorage */}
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
                Aktif &amp; Terhubung Penuh (Auth, Produk, POS, Keuangan, Profil, User &amp; OTP WA)
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SettingsView
