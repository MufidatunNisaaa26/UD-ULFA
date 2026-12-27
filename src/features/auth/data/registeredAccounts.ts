export interface UserAccount {
  username: string
  password?: string
  displayName: string
  role: 'Owner' | 'Kasir' | 'admin'
  email?: string
  whatsapp?: string
}

// Data dummy login telah dihapus. Semua login diverifikasi langsung melalui Backend API (/api/auth/login).
export const registeredAccounts: UserAccount[] = []
