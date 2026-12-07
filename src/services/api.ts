/**
 * API Service untuk UD ULFA
 * Terhubung ke backend https://toko-ulfa-production.up.railway.app/api
 */

export const BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  'https://toko-ulfa-production.up.railway.app/api'
).replace(/\/+$/, '')

export const API_ORIGIN = BASE_URL.replace(/\/api$/i, '')

export function resolveApiImageUrl(gambar?: string | null): string | undefined {
  if (!gambar) return undefined
  const trimmed = gambar.trim()
  if (!trimmed || trimmed.includes('placehold.co')) return undefined
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed
  }
  return `${API_ORIGIN}${trimmed.startsWith('/') ? trimmed : `/${trimmed}`}`
}

// Helper request umum
async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('udulfa_token')
  const headers = new Headers(options.headers || {})

  // Lampirkan JWT Bearer token jika sudah login
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  // Jika body bukan FormData, tambahkan Content-Type JSON
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const url = `${BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 10000)

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      signal: options.signal || controller.signal,
    })

    clearTimeout(timeoutId)

    // Parse response
    let data: any = null
    const contentType = response.headers.get('content-type')
    if (contentType && contentType.includes('application/json')) {
      data = await response.json()
    } else {
      data = await response.text()
    }

    if (!response.ok) {
      const errorMsg =
        (data && typeof data === 'object' && (data.error || data.message)) ||
        (typeof data === 'string' && data) ||
        `Request failed with status ${response.status}`
      throw new Error(errorMsg)
    }

    return data as T
  } catch (err: any) {
    clearTimeout(timeoutId)
    throw err
  }
}

// Tipe Data Model API
export interface ApiProduct {
  id: number
  nama: string
  kategori: string
  harga_beli?: number
  harga: number
  stok: number
  deskripsi?: string
  gambar?: string | null
  created_at?: string
}

export interface ApiCategory {
  nama: string
  jumlah_produk: number
  total_stok: number
}

export interface ApiDashboardSummary {
  total_produk: number
  stok_menipis: number
  transaksi_hari_ini: number
  pendapatan_hari_ini: number
}

export interface ApiDailyRevenue {
  tanggal: string
  pendapatan: number
  jumlah_transaksi: number
}

export interface ApiTransactionItem {
  produk_id: number
  nama?: string
  jumlah: number
  subtotal?: number
}

export interface ApiTransactionReceipt {
  id: number
  no_transaksi: string
  total_harga: number
  metode_pembayaran: string
  uang_diterima?: number | null
  kembalian?: number | null
  tanggal: string
  items?: ApiTransactionItem[]
}

export interface ApiExpense {
  id: number
  keterangan: string
  jumlah: number
  tanggal: string
}

export interface ApiFinanceRekap {
  periode: { dari: string | null; sampai: string | null }
  pemasukan: number
  pengeluaran: number
  laba_bersih: number
  jumlah_transaksi: number
  jumlah_pengeluaran: number
}

export interface ApiFinanceDailyPoint {
  tanggal: string
  pemasukan: number
  pengeluaran: number
  laba: number
}

export interface ApiUser {
  id: number
  username: string
  nama: string
  role: string
  email?: string | null
  no_wa?: string | null
  created_at?: string
}

export interface ApiUpdateProfilePayload {
  nama?: string
  email?: string | null
  no_wa?: string | null
  password_lama?: string
  password_baru?: string
}

export interface ApiCreateUserPayload {
  username: string
  nama: string
  password: string
  role: string
  email?: string | null
  no_wa?: string | null
}

export interface ApiUpdateUserPayload {
  nama?: string
  role?: string
  email?: string | null
  no_wa?: string | null
  password?: string
}

export interface ApiLoginResponse {
  token: string
  tipe: string
  berlaku_detik: number
  user: ApiUser
}

export const api = {
  // Autentikasi
  auth: {
    login: (body: { username: string; password: string }) =>
      request<ApiLoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    getMe: () => request<ApiUser | { user: ApiUser }>('/auth/me'),
    updateProfile: (body: ApiUpdateProfilePayload) =>
      request<{ message: string; user: ApiUser }>('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify(body),
      }),
    logout: () =>
      request<{ message: string }>('/auth/logout', {
        method: 'POST',
      }),
    lupaPassword: (akun: string) =>
      request<{ message: string; otp?: string }>('/auth/lupa-password', {
        method: 'POST',
        body: JSON.stringify({ akun }),
      }),
    resetPassword: (body: { akun: string; otp: string; password_baru: string }) =>
      request<{ message: string }>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
  },

  // Produk
  produk: {
    getAll: (params?: { kategori?: string; cari?: string; stok_maks?: number }) => {
      const q = new URLSearchParams()
      if (params?.kategori && params.kategori !== 'Semua') q.append('kategori', params.kategori)
      if (params?.cari) q.append('cari', params.cari)
      if (params?.stok_maks !== undefined) q.append('stok_maks', params.stok_maks.toString())
      const queryStr = q.toString() ? `?${q.toString()}` : ''
      return request<ApiProduct[]>(`/produk${queryStr}`)
    },
    getById: (id: number | string) => request<ApiProduct>(`/produk/${id}`),
    create: (body: FormData | Partial<ApiProduct>) =>
      request<ApiProduct>('/produk', {
        method: 'POST',
        body: body instanceof FormData ? body : JSON.stringify(body),
      }),
    update: (id: number | string, body: FormData | Partial<ApiProduct>) =>
      request<ApiProduct>(`/produk/${id}`, {
        method: 'PUT',
        body: body instanceof FormData ? body : JSON.stringify(body),
      }),
    delete: (id: number | string) =>
      request<{ message: string }>(`/produk/${id}`, {
        method: 'DELETE',
      }),
    updateStok: (
      id: number | string,
      aksi: 'tambah' | 'kurang',
      jumlah: number
    ) =>
      request<{ message: string; stokBaru: number }>(`/produk/${id}/stok`, {
        method: 'PUT',
        body: JSON.stringify({ aksi, jumlah }),
      }),
  },

  // Kategori
  kategori: {
    getAll: () => request<ApiCategory[]>('/kategori'),
  },

  // Transaksi Kasir POS & Laporan
  transaksi: {
    create: (body: {
      items: { produk_id: number; jumlah: number }[]
      metode_pembayaran?: string
      no_transaksi?: string
      uang_diterima?: number
    }) =>
      request<{
        message: string
        id: number
        no_transaksi: string
        total_harga: number
        uang_diterima?: number
        kembalian?: number
      }>('/transaksi', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    void: (id: number | string) =>
      request<{ message: string }>(`/transaksi/${id}`, {
        method: 'DELETE',
      }),
    getLaporan: (params?: { dari?: string; sampai?: string }) => {
      const q = new URLSearchParams()
      if (params?.dari) q.append('dari', params.dari)
      if (params?.sampai) q.append('sampai', params.sampai)
      const queryStr = q.toString() ? `?${q.toString()}` : ''
      return request<ApiTransactionReceipt[]>(`/laporan${queryStr}`)
    },
    getDetailLaporan: (id: number | string) =>
      request<ApiTransactionReceipt>(`/laporan/${id}`),
    downloadCsv: async (params?: { dari?: string; sampai?: string }) => {
      const q = new URLSearchParams()
      if (params?.dari) q.append('dari', params.dari)
      if (params?.sampai) q.append('sampai', params.sampai)
      const queryStr = q.toString() ? `?${q.toString()}` : ''
      const token = localStorage.getItem('udulfa_token')
      const headers: Record<string, string> = {}
      if (token) {
        headers.Authorization = `Bearer ${token}`
      }
      const res = await fetch(`${BASE_URL}/laporan/export${queryStr}`, {
        headers,
      })
      if (!res.ok) throw new Error('Gagal mengunduh laporan CSV')
      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `laporan-transaksi-${new Date().toISOString().slice(0, 10)}.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    },
  },

  // Pengeluaran / Beban Operasional
  pengeluaran: {
    getAll: (params?: { dari?: string; sampai?: string }) => {
      const q = new URLSearchParams()
      if (params?.dari) q.append('dari', params.dari)
      if (params?.sampai) q.append('sampai', params.sampai)
      const queryStr = q.toString() ? `?${q.toString()}` : ''
      return request<ApiExpense[]>(`/pengeluaran${queryStr}`)
    },
    create: (body: { keterangan: string; jumlah: number; tanggal?: string }) =>
      request<{ message: string; id: number }>('/pengeluaran', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    update: (
      id: number | string,
      body: { keterangan?: string; jumlah?: number; tanggal?: string }
    ) =>
      request<{ message: string }>(`/pengeluaran/${id}`, {
        method: 'PUT',
        body: JSON.stringify(body),
      }),
    delete: (id: number | string) =>
      request<{ message: string }>(`/pengeluaran/${id}`, {
        method: 'DELETE',
      }),
  },

  // Rekap & Grafik Keuangan
  keuangan: {
    getRekap: (params?: { dari?: string; sampai?: string }) => {
      const q = new URLSearchParams()
      if (params?.dari) q.append('dari', params.dari)
      if (params?.sampai) q.append('sampai', params.sampai)
      const queryStr = q.toString() ? `?${q.toString()}` : ''
      return request<ApiFinanceRekap>(`/keuangan/rekap${queryStr}`)
    },
    getGrafik: (hari = 30) =>
      request<ApiFinanceDailyPoint[]>(`/keuangan/grafik?hari=${hari}`),
  },

  // Dashboard & Statistik
  dashboard: {
    getSummary: () => request<ApiDashboardSummary>('/dashboard'),
    getGrafik: (hari = 7) =>
      request<ApiDailyRevenue[]>(`/dashboard/grafik?hari=${hari}`),
  },

  // Manajemen User / Kasir (Khusus Admin)
  users: {
    getAll: () => request<ApiUser[]>('/users'),
    create: (body: ApiCreateUserPayload) =>
      request<{ message: string; id: number }>('/users', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    update: (id: number | string, body: ApiUpdateUserPayload) =>
      request<{ message: string }>(`/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(body),
      }),
    delete: (id: number | string) =>
      request<{ message: string }>(`/users/${id}`, {
        method: 'DELETE',
      }),
  },
}

export default api
