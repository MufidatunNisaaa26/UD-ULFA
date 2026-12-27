import { create } from 'zustand'
import {
  api,
  type ApiDashboardSummary,
  type ApiDailyRevenue,
} from '../../../services/api'

interface DashboardState {
  summary: ApiDashboardSummary | null
  dailyGrafik: ApiDailyRevenue[]
  isLoading: boolean
  fetchDashboardData: (hari?: number) => Promise<void>
}

export const useDashboardStore = create<DashboardState>((set) => ({
  summary: null,
  dailyGrafik: [],
  isLoading: false,

  fetchDashboardData: async (hari = 7) => {
    set({ isLoading: true })
    try {
      const [summary, grafik] = await Promise.all([
        api.dashboard.getSummary().catch(() => null),
        api.dashboard.getGrafik(hari).catch(() => null),
      ])
      set({
        summary: summary ?? null,
        dailyGrafik: Array.isArray(grafik) ? grafik : [],
        isLoading: false,
      })
    } catch (err) {
      console.warn('Gagal memuat ringkasan & grafik dashboard dari server:', err)
      set({ isLoading: false })
    }
  },
}))
