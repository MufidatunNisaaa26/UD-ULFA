export interface UserAccount {
  username: string
  password?: string
  displayName: string
  role: 'Owner' | 'Kasir'
  email?: string
}

// Data dummy telah dihapus. Semua akun diverifikasi langsung melalui Backend API (/api/auth).
export const registeredAccounts: UserAccount[] = []

