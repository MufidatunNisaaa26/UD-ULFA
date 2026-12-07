import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../../services/api'
import type { UserAccount } from '../../auth/data/registeredAccounts'
import { useProductStore } from '../stores/useProductStore'
import { useFinanceStore } from '../stores/useFinanceStore'
import { useTransactionStore } from '../stores/useTransactionStore'
import { useSettingsStore } from '../stores/useSettingsStore'
import { useDashboardStore } from '../stores/useDashboardStore'

export type DashboardSubView =
  | 'overview'
  | 'product-detail'
  | 'receipt-detail'
  | 'stock-detail'
  | 'financial-detail'

export type ProductViewMode = 'list' | 'create' | 'edit'

function getFormattedCurrentDate() {
  return new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function useDashboard() {
  const navigate = useNavigate()

  useEffect(() => {
    useProductStore.getState().fetchProducts()
    useProductStore.getState().fetchCategories()
    useFinanceStore.getState().fetchTransactions()
    useTransactionStore.getState().fetchTransactions()
    useDashboardStore.getState().fetchDashboardData(7)

    // Verifikasi token & user aktif jika ada token
    const token = localStorage.getItem('udulfa_token')
    if (token) {
      api.auth
        .getMe()
        .then((res) => {
          const userData = 'user' in res ? res.user : res
          if (userData && userData.username) {
            const acc: UserAccount = {
              username: userData.username,
              displayName: userData.nama || userData.username,
              role: (userData.role as UserAccount['role']) || 'Owner',
              email: userData.email || undefined,
              whatsapp: userData.no_wa || undefined,
            }
            localStorage.setItem('udulfa_active_user', JSON.stringify(acc))
            useSettingsStore.getState().setAccountInfo({
              id: userData.id,
              nama: userData.nama || userData.username,
              username: acc.username,
              email: userData.email || 'Belum didaftarkan',
              whatsapp: userData.no_wa || 'Belum didaftarkan',
              role: userData.role || 'admin',
              statusAkun: userData.role || 'Aktif',
            })
          }
        })
        .catch(() => {
          // Token expired / offline
        })
    }
  }, [])

  const [activeUser] = useState<UserAccount>(() => {
    try {
      const stored =
        localStorage.getItem('udulfa_active_user') ||
        sessionStorage.getItem('udulfa_active_user')
      if (stored) {
        return JSON.parse(stored)
      }
    } catch {
      // ignore parsing error
    }

    return {
      username: 'Pengguna',
      displayName: 'Kasir UD ULFA',
      role: 'Kasir',
    }
  })

  const [currentTab, setCurrentTab] = useState('dashboard')
  const [dashboardSubView, setDashboardSubView] = useState<DashboardSubView>('overview')
  const [productViewMode, setProductViewMode] = useState<ProductViewMode>('list')
  const [currentDate] = useState(getFormattedCurrentDate)
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 768
    }
    return false
  })

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarCollapsed(true)
      }
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const handleTabChange = (tabId: string) => {
    setCurrentTab(tabId)
    if (tabId === 'dashboard') {
      setDashboardSubView('overview')
    }
    if (tabId !== 'produk') {
      setProductViewMode('list')
    }
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setIsSidebarCollapsed(true)
    }
  }

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => !prev)
  }

  const handleOpenLogoutModal = () => {
    setIsLogoutModalOpen(true)
  }

  const handleCloseLogoutModal = () => {
    setIsLogoutModalOpen(false)
  }

  const handleConfirmLogout = () => {
    setIsLogoutModalOpen(false)
    // Revoke token di sisi server
    api.auth.logout().catch(() => {})
    localStorage.removeItem('udulfa_active_user')
    localStorage.removeItem('udulfa_token')
    sessionStorage.removeItem('udulfa_active_user')
    navigate('/login')
  }

  return {
    activeUser,
    currentTab,
    setCurrentTab,
    dashboardSubView,
    setDashboardSubView,
    productViewMode,
    setProductViewMode,
    currentDate,
    isLogoutModalOpen,
    isSidebarCollapsed,
    toggleSidebar,
    handleTabChange,
    handleLogout: handleOpenLogoutModal,
    handleCloseLogoutModal,
    handleConfirmLogout,
  }
}
