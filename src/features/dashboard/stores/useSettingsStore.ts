import { create } from 'zustand'

export interface AccountInfo {
  username: string
  email: string
  whatsapp: string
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
  setAccountInfo: (info: Partial<AccountInfo>) => void
}

function getInitialAccountInfo(): AccountInfo {
  try {
    const raw =
      localStorage.getItem('udulfa_active_user') ||
      sessionStorage.getItem('udulfa_active_user')
    if (raw) {
      const user = JSON.parse(raw)
      return {
        username: user.username || 'Pengguna',
        email: user.email || 'Terdaftar via API',
        whatsapp: '+62 812-3456-7890',
        tanggalDibuat: 'Akun Aktif',
        statusAkun: user.role || 'Kasir',
      }
    }
  } catch {
    // ignore
  }

  return {
    username: 'Kasir UD Ulfa',
    email: 'admin@udulfa.com',
    whatsapp: 'Belum didaftarkan',
    tanggalDibuat: 'Hari ini',
    statusAkun: 'Aktif',
  }
}

export const useSettingsStore = create<SettingsState>((set) => ({
  accountInfo: getInitialAccountInfo(),
  securityInfo: {
    passwordMasked: '••••••••••',
    isVerified: true,
    terakhirLogin: new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }) + ', ' + new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB',
    statusSesi: 'Sesi Aktif',
  },
  setAccountInfo: (info) =>
    set((state) => ({
      accountInfo: { ...state.accountInfo, ...info },
    })),
}))
