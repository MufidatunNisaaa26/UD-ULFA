import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../../services/api'
import type { UserAccount } from '../../auth/data/registeredAccounts'
import { useProductStore } from '../stores/useProductStore'
import { useFinanceStore } from '../stores/useFinanceStore'
import { useTransactionStore } from '../stores/useTransactionStore'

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
    useFinanceStore.getState().fetchTransactions()
    useTransactionStore.getState().fetchTransactions()

    // Verifikasi token & user aktif jika ada token
    const token = localStorage.getItem('udulfa_token')
    if (token) {
      api.auth.getMe().then((res) => {
        if (res && res.user) {
          const acc: UserAccount = {
            username: res.user.username,
            displayName: res.user.nama || res.user.username,
            role: (res.user.role as any) || 'Owner',
            email: res.user.email,
          }
          localStorage.setItem('udulfa_active_user', JSON.stringify(acc))
        }
      }).catch(() => {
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
