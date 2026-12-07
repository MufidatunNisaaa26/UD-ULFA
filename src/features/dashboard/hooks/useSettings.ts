import { useState, useEffect } from 'react'
import { useSettingsStore } from '../stores/useSettingsStore'
import { useProductStore } from '../stores/useProductStore'
import { useTransactionStore } from '../stores/useTransactionStore'
import { useFinanceStore } from '../stores/useFinanceStore'
import { useDashboardStore } from '../stores/useDashboardStore'
import {
  profileUpdateSchema,
  createUserSchema,
  updateUserSchema,
  type ManagedUserRole,
} from '../schemas/settingsSchema'
import type { ApiUser } from '../../../services/api'

export function useSettings() {
  const {
    accountInfo,
    securityInfo,
    users,
    isLoadingProfile,
    isLoadingUsers,
    fetchProfile,
    updateProfile,
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
  } = useSettingsStore()

  const isAdmin =
    accountInfo.role.toLowerCase() === 'admin' ||
    accountInfo.role.toLowerCase() === 'owner'

  useEffect(() => {
    fetchProfile()
    if (isAdmin) {
      fetchUsers()
    }
  }, [fetchProfile, fetchUsers, isAdmin])

  // Toast / Notice
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [isCleaning, setIsCleaning] = useState(false)
  const [cleanNotice, setCleanNotice] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev))
    }, 4000)
  }

  // --- 1. Edit Profil State ---
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [profileNama, setProfileNama] = useState('')
  const [profileEmail, setProfileEmail] = useState('')
  const [profileNoWa, setProfileNoWa] = useState('')
  const [profileOldPw, setProfileOldPw] = useState('')
  const [profileNewPw, setProfileNewPw] = useState('')
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({})

  const handleOpenEditProfile = () => {
    setProfileNama(accountInfo.nama === 'Pengguna' ? '' : accountInfo.nama)
    setProfileEmail(
      accountInfo.email === 'Belum didaftarkan' ? '' : accountInfo.email
    )
    setProfileNoWa(
      accountInfo.whatsapp === 'Belum didaftarkan' ? '' : accountInfo.whatsapp
    )
    setProfileOldPw('')
    setProfileNewPw('')
    setProfileErrors({})
    setIsEditingProfile(true)
  }

  const handleCancelEditProfile = () => {
    setIsEditingProfile(false)
    setProfileErrors({})
  }

  const clearProfileFieldError = (field: string) => {
    if (profileErrors[field] || profileErrors.general) {
      setProfileErrors((prev) => ({ ...prev, [field]: '', general: '' }))
    }
  }

  const handleSubmitProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setProfileErrors({})

    const parsed = profileUpdateSchema.safeParse({
      nama: profileNama,
      email: profileEmail,
      no_wa: profileNoWa,
      password_lama: profileOldPw,
      password_baru: profileNewPw,
    })

    if (!parsed.success) {
      const errs: Record<string, string> = {}
      parsed.error.issues.forEach((issue) => {
        const key = String(issue.path[0])
        if (!errs[key]) errs[key] = issue.message
      })
      setProfileErrors(errs)
      return
    }

    const d = parsed.data
    const payload: {
      nama: string
      email?: string | null
      no_wa?: string | null
      password_lama?: string
      password_baru?: string
    } = {
      nama: d.nama,
      email: d.email ? d.email : null,
      no_wa: d.no_wa ? d.no_wa.replace(/\D/g, '') : null,
    }
    if (d.password_baru && d.password_baru.trim().length > 0) {
      payload.password_lama = d.password_lama?.trim()
      payload.password_baru = d.password_baru.trim()
    }

    const res = await updateProfile(payload)
    if (!res.ok) {
      setProfileErrors({ general: res.message })
      return
    }

    setIsEditingProfile(false)
    setProfileOldPw('')
    setProfileNewPw('')
    showToast(`✅ ${res.message}`)
  }

  // --- 2. Manajemen User State (Admin) ---
  const [userFormMode, setUserFormMode] = useState<'closed' | 'create' | 'edit'>('closed')
  const [editingUser, setEditingUser] = useState<ApiUser | null>(null)
  const [userUsername, setUserUsername] = useState('')
  const [userNama, setUserNama] = useState('')
  const [userEmail, setUserEmail] = useState('')
  const [userNoWa, setUserNoWa] = useState('')
  const [userRole, setUserRole] = useState<ManagedUserRole>('kasir')
  const [userPassword, setUserPassword] = useState('')
  const [userErrors, setUserErrors] = useState<Record<string, string>>({})

  const handleOpenCreateUser = () => {
    setEditingUser(null)
    setUserUsername('')
    setUserNama('')
    setUserEmail('')
    setUserNoWa('')
    setUserRole('kasir')
    setUserPassword('')
    setUserErrors({})
    setUserFormMode('create')
  }

  const handleOpenEditUser = (u: ApiUser) => {
    setEditingUser(u)
    setUserUsername(u.username)
    setUserNama(u.nama || '')
    setUserEmail(u.email || '')
    setUserNoWa(u.no_wa || '')
    setUserRole(u.role === 'admin' ? 'admin' : 'kasir')
    setUserPassword('')
    setUserErrors({})
    setUserFormMode('edit')
  }

  const handleCancelUserForm = () => {
    setUserFormMode('closed')
    setEditingUser(null)
    setUserErrors({})
  }

  const clearUserFieldError = (field: string) => {
    if (userErrors[field] || userErrors.general) {
      setUserErrors((prev) => ({ ...prev, [field]: '', general: '' }))
    }
  }

  const handleSubmitUserForm = async (e: React.FormEvent) => {
    e.preventDefault()
    setUserErrors({})

    if (userFormMode === 'create') {
      const parsed = createUserSchema.safeParse({
        username: userUsername,
        nama: userNama,
        email: userEmail,
        no_wa: userNoWa,
        role: userRole,
        password: userPassword,
      })

      if (!parsed.success) {
        const errs: Record<string, string> = {}
        parsed.error.issues.forEach((issue) => {
          const key = String(issue.path[0])
          if (!errs[key]) errs[key] = issue.message
        })
        setUserErrors(errs)
        return
      }

      const d = parsed.data
      const res = await createUser({
        username: d.username,
        nama: d.nama,
        email: d.email ? d.email : null,
        no_wa: d.no_wa ? d.no_wa.replace(/\D/g, '') : null,
        role: d.role,
        password: d.password,
      })

      if (!res.ok) {
        setUserErrors({ general: res.message })
        return
      }

      setUserFormMode('closed')
      showToast(`✅ ${res.message}`)
    } else if (userFormMode === 'edit' && editingUser) {
      const parsed = updateUserSchema.safeParse({
        nama: userNama,
        email: userEmail,
        no_wa: userNoWa,
        role: userRole,
        password: userPassword,
      })

      if (!parsed.success) {
        const errs: Record<string, string> = {}
        parsed.error.issues.forEach((issue) => {
          const key = String(issue.path[0])
          if (!errs[key]) errs[key] = issue.message
        })
        setUserErrors(errs)
        return
      }

      const d = parsed.data
      const payload: {
        nama: string
        email?: string | null
        no_wa?: string | null
        role: ManagedUserRole
        password?: string
      } = {
        nama: d.nama,
        email: d.email ? d.email : null,
        no_wa: d.no_wa ? d.no_wa.replace(/\D/g, '') : null,
        role: d.role,
      }
      if (d.password && d.password.trim().length > 0) {
        payload.password = d.password.trim()
      }

      const res = await updateUser(editingUser.id, payload)
      if (!res.ok) {
        setUserErrors({ general: res.message })
        return
      }

      setUserFormMode('closed')
      setEditingUser(null)
      showToast(`✅ ${res.message}`)
    }
  }

  const handleDeleteUser = async (u: ApiUser) => {
    const ok = window.confirm(
      `Apakah Anda yakin ingin menghapus akun "${u.username}" (${u.nama})?`
    )
    if (!ok) return
    const res = await deleteUser(u.id)
    showToast(res.ok ? `✅ ${res.message}` : `⚠️ ${res.message}`)
  }

  // --- 3. Cache Cleanup & Sync ---
  const handleClearLocalStorage = async () => {
    const ok = window.confirm(
      'Apakah Anda yakin ingin membersihkan semua cache data lokal di browser ini dan memuat ulang data murni dari Backend API?'
    )
    if (!ok) return

    setIsCleaning(true)
    setCleanNotice(null)

    try {
      localStorage.removeItem('udulfa_local_products')
      localStorage.removeItem('udulfa_local_completed_transactions_v1')
      localStorage.removeItem('udulfa_finance_records_v1')
      localStorage.removeItem('udulfa_local_expenses')

      useProductStore.getState().resetProducts()
      useTransactionStore.setState({
        cartItems: [],
        transactionCount: 0,
        completedTransactions: [],
      })
      useFinanceStore.getState().resetFinance()

      await Promise.allSettled([
        useProductStore.getState().fetchProducts(),
        useProductStore.getState().fetchCategories(),
        useTransactionStore.getState().fetchTransactions(),
        useFinanceStore.getState().fetchTransactions(),
        useDashboardStore.getState().fetchDashboardData(7),
        fetchProfile(),
        isAdmin ? fetchUsers() : Promise.resolve(),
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

  return {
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
    // Edit profile
    isEditingProfile,
    profileNama,
    setProfileNama: (v: string) => {
      setProfileNama(v)
      clearProfileFieldError('nama')
    },
    profileEmail,
    setProfileEmail: (v: string) => {
      setProfileEmail(v)
      clearProfileFieldError('email')
    },
    profileNoWa,
    setProfileNoWa: (v: string) => {
      setProfileNoWa(v)
      clearProfileFieldError('no_wa')
    },
    profileOldPw,
    setProfileOldPw: (v: string) => {
      setProfileOldPw(v)
      clearProfileFieldError('password_lama')
    },
    profileNewPw,
    setProfileNewPw: (v: string) => {
      setProfileNewPw(v)
      clearProfileFieldError('password_baru')
    },
    profileErrors,
    handleOpenEditProfile,
    handleCancelEditProfile,
    handleSubmitProfile,
    // User management
    userFormMode,
    editingUser,
    userUsername,
    setUserUsername: (v: string) => {
      setUserUsername(v)
      clearUserFieldError('username')
    },
    userNama,
    setUserNama: (v: string) => {
      setUserNama(v)
      clearUserFieldError('nama')
    },
    userEmail,
    setUserEmail: (v: string) => {
      setUserEmail(v)
      clearUserFieldError('email')
    },
    userNoWa,
    setUserNoWa: (v: string) => {
      setUserNoWa(v)
      clearUserFieldError('no_wa')
    },
    userRole,
    setUserRole: (v: ManagedUserRole) => {
      setUserRole(v)
      clearUserFieldError('role')
    },
    userPassword,
    setUserPassword: (v: string) => {
      setUserPassword(v)
      clearUserFieldError('password')
    },
    userErrors,
    handleOpenCreateUser,
    handleOpenEditUser,
    handleCancelUserForm,
    handleSubmitUserForm,
    handleDeleteUser,
  }
}
