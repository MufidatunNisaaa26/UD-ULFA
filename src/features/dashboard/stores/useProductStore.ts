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

export const INITIAL_MOCK_PRODUCTS: ProductItem[] = [
  {
    id: 'PRD-001',
    no: 1,
    sku: 'ATK-SIDU-38',
    namaProduk: 'Buku Tulis SiDU',
    kategori: 'ATK',
    harga: 35000,
    hargaBeli: 28000,
    stokJumlah: 48,
    stokSatuan: 'Pak',
    stokText: '48 Pak',
    imageType: 'buku-sidu',
  },
  {
    id: 'PRD-002',
    no: 2,
    sku: 'PJN-MORI-12',
    namaProduk: 'Kain Kafan Mori',
    kategori: 'Perlengkapan Jenazah',
    harga: 565000,
    hargaBeli: 480000,
    stokJumlah: 14,
    stokSatuan: 'Roll',
    stokText: '14 Roll',
    imageType: 'kain-kafan',
  },
  {
    id: 'PRD-003',
    no: 3,
    sku: 'PAK-PRAMUKA-L',
    namaProduk: 'Seragam Pramuka',
    kategori: 'Perlengkapan Sekolah',
    harga: 75000,
    hargaBeli: 60000,
    stokJumlah: 4,
    stokSatuan: 'Pcs',
    stokText: '4 Pcs',
    imageType: 'seragam-pramuka',
  },
  {
    id: 'PRD-004',
    no: 4,
    sku: 'ATK-FABER-2B',
    namaProduk: 'Pensil 2B Faber',
    kategori: 'ATK',
    harga: 52000,
    hargaBeli: 42000,
    stokJumlah: 28,
    stokSatuan: 'Lusin',
    stokText: '28 Lusin',
    imageType: 'pensil-faber',
  },
  {
    id: 'PRD-005',
    no: 5,
    sku: 'ATK-SNOWMAN-M',
    namaProduk: 'Spidol Snowman',
    kategori: 'ATK',
    harga: 11000,
    hargaBeli: 8500,
    stokJumlah: 85,
    stokSatuan: 'Pcs',
    stokText: '85 Pcs',
    imageType: 'spidol-snowman',
  },
  {
    id: 'PRD-006',
    no: 6,
    sku: 'PJN-KASTURI-100',
    namaProduk: 'Minyak Wangi Jenazah',
    kategori: 'Perlengkapan Jenazah',
    harga: 45000,
    hargaBeli: 35000,
    stokJumlah: 19,
    stokSatuan: 'Botol',
    stokText: '19 Botol',
    imageType: 'minyak-wangi',
  },
  {
    id: 'PRD-007',
    no: 7,
    sku: 'PRL-TAS-POLO',
    namaProduk: 'Tas Ransel Sekolah',
    kategori: 'Perlengkapan Sekolah',
    harga: 135000,
    hargaBeli: 105000,
    stokJumlah: 0,
    stokSatuan: 'Pcs',
    stokText: '0 Pcs',
    imageType: 'tas-ransel',
  },
  {
    id: 'PRD-008',
    no: 8,
    sku: 'PJN-KAPAS-500',
    namaProduk: 'Kapas Gulung Medis',
    kategori: 'Perlengkapan Jenazah',
    harga: 28000,
    hargaBeli: 21000,
    stokJumlah: 32,
    stokSatuan: 'Roll',
    stokText: '32 Roll',
    imageType: 'kapas-medis',
  },
  {
    id: 'PRD-009',
    no: 9,
    sku: 'ATK-JOYKO-B40',
    namaProduk: 'Penghapus Joyko',
    kategori: 'ATK',
    harga: 18000,
    hargaBeli: 14000,
    stokJumlah: 50,
    stokSatuan: 'Pak',
    stokText: '50 Pak',
    imageType: 'penghapus-joyko',
  },
  {
    id: 'PRD-010',
    no: 10,
    sku: 'PAK-SD-MP-02',
    namaProduk: 'Seragam Merah Putih',
    kategori: 'Perlengkapan Sekolah',
    harga: 70000,
    hargaBeli: 55000,
    stokJumlah: 6,
    stokSatuan: 'Pcs',
    stokText: '6 Pcs',
    imageType: 'seragam-merah-putih',
  },
  {
    id: 'PRD-011',
    no: 11,
    sku: 'PJN-TIKAR-2M',
    namaProduk: 'Tikar Pandan Jenazah',
    kategori: 'Perlengkapan Jenazah',
    harga: 85000,
    hargaBeli: 65000,
    stokJumlah: 8,
    stokSatuan: 'Lembar',
    stokText: '8 Lembar',
    imageType: 'tikar-pandan',
  },
]

function loadLocalProducts(): ProductItem[] {
  try {
    const raw = localStorage.getItem('udulfa_local_products')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
    return INITIAL_MOCK_PRODUCTS
  } catch {
    return INITIAL_MOCK_PRODUCTS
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
    saveLocalProducts(INITIAL_MOCK_PRODUCTS)
    set({ products: INITIAL_MOCK_PRODUCTS })
  },
}))
