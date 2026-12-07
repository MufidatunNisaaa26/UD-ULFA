import { create } from 'zustand'
import { api, type ApiUpdateProfilePayload } from '../../../services/api'

export interface AccountInfo {
  id?: number
  nama: string
  username: string
  email: string
  whatsapp: string
  role: string
  tanggalDibuat: string
  statusAkun: string
}

export interface SecurityInfo {
  passwordMasked: string
  isVerified: boolean
  terakhirLogin: string
  statusSesi: string
}

interface SettingsState {
  accountInfo: AccountInfo
  securityInfo: SecurityInfo
  isLoadingProfile: boolean
  setAccountInfo: (info: Partial<AccountInfo>) => void
  fetchProfile: () => Promise<void>
  updateProfile: (
    payload: ApiUpdateProfilePayload
  ) => Promise<{ ok: boolean; message: string }>
}

function getInitialAccountInfo(): AccountInfo {
  try {
    const raw =
      localStorage.getItem('udulfa_active_user') ||
      sessionStorage.getItem('udulfa_active_user')
    if (raw) {
      const user = JSON.parse(raw)
      return {
        nama: user.displayName || user.username || 'Admin UD ULFA',
        username: user.username || 'UDULFA',
        email: user.email || 'Belum didaftarkan',
        whatsapp: user.whatsapp || 'Belum didaftarkan',
        role: user.role || 'admin',
        tanggalDibuat: 'Akun Aktif',
        statusAkun: user.role || 'Admin',
      }
    }
  } catch {
    // ignore
  }

  return {
    nama: 'Admin UD ULFA',
    username: 'UDULFA',
    email: 'Belum didaftarkan',
    whatsapp: 'Belum didaftarkan',
    role: 'admin',
    tanggalDibuat: 'Aktif',
    statusAkun: 'Admin',
  }
}

export const useSettingsStore = create<SettingsState>((set) => ({
  accountInfo: getInitialAccountInfo(),
  securityInfo: {
    passwordMasked: '••••••••••',
    isVerified: true,
    terakhirLogin:
      new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }) +
      ', ' +
      new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }) +
      ' WIB',
    statusSesi: 'Sesi Aktif',
  },
  isLoadingProfile: false,

  setAccountInfo: (info) =>
    set((state) => ({
      accountInfo: { ...state.accountInfo, ...info },
    })),

  fetchProfile: async () => {
    set({ isLoadingProfile: true })
    try {
      const res = await api.auth.getMe()
      const u = 'user' in res ? res.user : res
      if (u && u.username) {
        const nextInfo: AccountInfo = {
          id: u.id,
          nama: u.nama || u.username,
          username: u.username,
          email: u.email || 'Belum didaftarkan',
          whatsapp: u.no_wa || 'Belum didaftarkan',
          role: u.role || 'admin',
          tanggalDibuat: u.created_at
            ? new Date(u.created_at).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })
            : 'Akun Aktif',
          statusAkun: u.role || 'Admin',
        }
        set({ accountInfo: nextInfo, isLoadingProfile: false })
        localStorage.setItem(
          'udulfa_active_user',
          JSON.stringify({
            username: u.username,
            displayName: u.nama || u.username,
            role: u.role || 'admin',
            email: u.email || undefined,
            whatsapp: u.no_wa || undefined,
          })
        )
      } else {
        set({ isLoadingProfile: false })
      }
    } catch {
      set({ isLoadingProfile: false })
    }
  },

  updateProfile: async (payload) => {
    set({ isLoadingProfile: true })
    try {
      const res = await api.auth.updateProfile(payload)
      const u = res.user
      if (u) {
        set((state) => ({
          accountInfo: {
            ...state.accountInfo,
            id: u.id,
            nama: u.nama || u.username,
            username: u.username,
            email: u.email || 'Belum didaftarkan',
            whatsapp: u.no_wa || 'Belum didaftarkan',
            role: u.role || state.accountInfo.role,
            statusAkun: u.role || state.accountInfo.statusAkun,
          },
          isLoadingProfile: false,
        }))
        localStorage.setItem(
          'udulfa_active_user',
          JSON.stringify({
            username: u.username,
            displayName: u.nama || u.username,
            role: u.role || 'admin',
            email: u.email || undefined,
            whatsapp: u.no_wa || undefined,
          })
        )
      } else {
        set({ isLoadingProfile: false })
      }
      return { ok: true, message: res.message || 'Profil berhasil diperbarui.' }
    } catch (err: any) {
      set({ isLoadingProfile: false })
      return {
        ok: false,
        message: err.message || 'Gagal memperbarui profil.',
      }
    }
  },
}))
