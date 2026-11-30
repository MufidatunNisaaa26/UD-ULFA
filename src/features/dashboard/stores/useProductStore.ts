import { create } from 'zustand'
import { api, type ApiProduct } from '../../../services/api'
import type { ProductCategory } from '../schemas/productSchema'

export interface ProductItem {
  id: string
  no: number
  sku: string
  namaProduk: string
  kategori: ProductCategory
  harga: number
  hargaBeli?: number
  stokJumlah: number
  stokSatuan: string
  stokText?: string
  imageType:
    | 'buku-sidu'
    | 'kain-kafan'
    | 'seragam-pramuka'
    | 'pensil-faber'
    | 'spidol-snowman'
    | 'minyak-wangi'
    | 'tas-ransel'
    | 'kapas-medis'
    | 'penghapus-joyko'
    | 'seragam-merah-putih'
    | 'tikar-pandan'
    | 'pulpen-standard'
  customImageUrl?: string
}

// Data dummy telah dihapus. Semua data produk disinkronkan langsung dari Backend API (/api/produk).
export const INITIAL_MOCK_PRODUCTS: ProductItem[] = []

function loadLocalProducts(): ProductItem[] {
  try {
    const raw = localStorage.getItem('udulfa_local_products')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        // Bersihkan jika masih menyimpan data dummy lama
        const isMock = parsed.some(
          (p: any) => p.sku === 'ATK-SIDU-38' || p.sku === 'PJN-MORI-12' || p.id === 'PRD-001'
        )
        if (isMock) {
          localStorage.removeItem('udulfa_local_products')
          return []
        }
        return parsed
      }
    }
    return []
  } catch {
    return []
  }
}

function saveLocalProducts(products: ProductItem[]) {
  try {
    localStorage.setItem('udulfa_local_products', JSON.stringify(products))
  } catch {
    // ignore
  }
}

function mapApiToProductItem(item: ApiProduct, idx: number): ProductItem {
  const kategori = (
    item.kategori === 'Perlengkapan Sekolah' ||
    item.kategori === 'Perlengkapan Jenazah'
      ? item.kategori
      : 'ATK'
  ) as ProductCategory

  return {
    id: String(item.id),
    no: idx + 1,
    sku: `PRD-${String(item.id).padStart(4, '0')}`,
    namaProduk: item.nama,
    kategori,
    harga: Number(item.harga) || 0,
    hargaBeli: Number(item.harga_beli) || 0,
    stokJumlah: Number(item.stok) || 0,
    stokSatuan: 'Pcs',
    stokText: `${item.stok} Pcs`,
    imageType: 'buku-sidu',
    customImageUrl:
      item.gambar && !item.gambar.includes('placehold.co')
        ? item.gambar
        : undefined,
  }
}

interface ProductState {
  products: ProductItem[]
  isLoading: boolean
  error: string | null
  fetchProducts: () => Promise<void>
  addProduct: (
    newProduct: Omit<ProductItem, 'id' | 'no' | 'sku'>,
    imageFile?: File | null
  ) => Promise<boolean>
  updateProduct: (
    id: string,
    updated: Partial<ProductItem>,
    imageFile?: File | null
  ) => Promise<boolean>
  deleteProduct: (id: string) => Promise<boolean>
  resetProducts: () => void
}

export const useProductStore = create<ProductState>((set, get) => ({
  products: loadLocalProducts(),
  isLoading: false,
  error: null,

  fetchProducts: async () => {
    set({ isLoading: true, error: null })
    try {
      const data = await api.produk.getAll()
      if (Array.isArray(data) && data.length > 0) {
        const mapped = data.map(mapApiToProductItem)
        saveLocalProducts(mapped)
        set({ products: mapped, isLoading: false })
      } else {
        set({ products: loadLocalProducts(), isLoading: false })
      }
    } catch (err: any) {
      console.warn('Backend API produk offline, menggunakan data lokal terintegrasi:', err)
      set({ products: loadLocalProducts(), isLoading: false })
    }
  },

  addProduct: async (newProduct, imageFile) => {
    set({ isLoading: true, error: null })
    const id = `PRD-${Date.now().toString().slice(-4)}`
    const sku = `SKU-${Date.now().toString().slice(-4)}`
    const item: ProductItem = {
      ...newProduct,
      id,
      sku,
      no: 1,
    }
    const currentProducts = get().products.length > 0 ? get().products : loadLocalProducts()
    const updatedList = [item, ...currentProducts].map((p, idx) => ({
      ...p,
      no: idx + 1,
    }))
    saveLocalProducts(updatedList)
    set({ products: updatedList, isLoading: false })

    try {
      if (imageFile) {
        const formData = new FormData()
        formData.append('nama', newProduct.namaProduk)
        formData.append('kategori', newProduct.kategori)
        formData.append('harga', String(newProduct.harga))
        if (newProduct.hargaBeli !== undefined) {
          formData.append('harga_beli', String(newProduct.hargaBeli))
        }
        formData.append('stok', String(newProduct.stokJumlah))
        formData.append('deskripsi', '-')
        formData.append('gambar', imageFile)
        await api.produk.create(formData)
      } else {
        await api.produk.create({
          nama: newProduct.namaProduk,
          kategori: newProduct.kategori,
          harga: newProduct.harga,
          harga_beli: newProduct.hargaBeli || 0,
          stok: newProduct.stokJumlah,
          deskripsi: '-',
        })
      }
      return true
    } catch (err: any) {
      console.warn('Gagal sync produk ke server API, data tersimpan aman di lokal:', err)
      return false
    }
  },

  updateProduct: async (id, updated, imageFile) => {
    set({ isLoading: true, error: null })
    const currentProducts = get().products.length > 0 ? get().products : loadLocalProducts()
    const updatedList = currentProducts.map((p) =>
      p.id === id ? { ...p, ...updated } : p
    )
    saveLocalProducts(updatedList)
    set({ products: updatedList, isLoading: false })

    try {
      if (imageFile) {
        const formData = new FormData()
        if (updated.namaProduk) formData.append('nama', updated.namaProduk)
        if (updated.kategori) formData.append('kategori', updated.kategori)
        if (updated.harga !== undefined)
          formData.append('harga', String(updated.harga))
        if (updated.hargaBeli !== undefined)
          formData.append('harga_beli', String(updated.hargaBeli))
        if (updated.stokJumlah !== undefined)
          formData.append('stok', String(updated.stokJumlah))
        formData.append('gambar', imageFile)
        await api.produk.update(id, formData)
      } else {
        await api.produk.update(id, {
          nama: updated.namaProduk,
          kategori: updated.kategori,
          harga: updated.harga,
          harga_beli: updated.hargaBeli,
          stok: updated.stokJumlah,
        })
      }
      return true
    } catch (err: any) {
      console.warn('Gagal sync update produk ke server, data diperbarui di lokal:', err)
      return false
    }
  },

  deleteProduct: async (id) => {
    set({ isLoading: true, error: null })
    const currentProducts = get().products.length > 0 ? get().products : loadLocalProducts()
    const updatedList = currentProducts
      .filter((p) => p.id !== id)
      .map((p, idx) => ({ ...p, no: idx + 1 }))
    saveLocalProducts(updatedList)
    set({ products: updatedList, isLoading: false })

    try {
      await api.produk.delete(id)
      return true
    } catch (err: any) {
      console.warn('Gagal sync hapus produk ke server, data terhapus di lokal:', err)
      return false
    }
  },

  resetProducts: () => {
    localStorage.removeItem('udulfa_local_products')
    set({ products: [] })
  },
}))
