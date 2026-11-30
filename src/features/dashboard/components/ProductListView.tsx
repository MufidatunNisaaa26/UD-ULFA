import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  ChevronDown,
  Check,
  Package,
  Camera,
  AlertCircle,
} from 'lucide-react'
import {
  useProductList,
  type UseProductListProps,
} from '../hooks/useProductList'
import type { ProductItem } from '../stores/useProductStore'

export type ProductListViewProps = UseProductListProps
export type { ProductItem }

// Render Product Thumbnail Kecil (di Tabel)
function ProductThumbnail({
  type,
  customImageUrl,
}: {
  type?: ProductItem['imageType']
  customImageUrl?: string
}) {
  if (customImageUrl) {
    return (
      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-[12px] bg-slate-100 border border-purple-200/50 flex items-center justify-center shadow-2xs shrink-0 overflow-hidden">
        <img
          src={customImageUrl}
          alt="Thumbnail Produk"
          className="w-full h-full object-cover"
        />
      </div>
    )
  }

  const baseStyle =
    'w-9 h-9 sm:w-10 sm:h-10 rounded-[12px] flex items-center justify-center text-xs font-bold shrink-0 shadow-2xs border'

  switch (type) {
    case 'buku-sidu':
      return (
        <div className={`${baseStyle} bg-[#f5efe6] border-[#e6dac7] text-[#4a3b32]`}>
          <div className="flex flex-col items-center leading-none">
            <span className="text-[10px]">📓</span>
            <span className="text-[7px] font-black tracking-tighter">SiDU</span>
          </div>
        </div>
      )
    case 'kain-kafan':
      return (
        <div className={`${baseStyle} bg-[#eef7f9] border-[#d4ebf0] text-[#1e5b66]`}>
          <span className="text-sm">🧵</span>
        </div>
      )
    case 'seragam-pramuka':
      return (
        <div className={`${baseStyle} bg-[#fef5e7] border-[#f8e4c3] text-[#784612]`}>
          <span className="text-sm">👔</span>
        </div>
      )
    case 'pensil-faber':
      return (
        <div className={`${baseStyle} bg-[#eafaf1] border-[#cbf2db] text-[#196f3d]`}>
          <div className="flex flex-col items-center leading-none">
            <span className="text-xs">✏️</span>
            <span className="text-[7px] font-black">2B</span>
          </div>
        </div>
      )
    case 'spidol-snowman':
      return (
        <div className={`${baseStyle} bg-[#e8f4fc] border-[#c8e4f7] text-[#1b4f72]`}>
          <span className="text-sm">🖊️</span>
        </div>
      )
    case 'minyak-wangi':
      return (
        <div className={`${baseStyle} bg-[#fef0f2] border-[#fcd5dc] text-[#900c3f]`}>
          <span className="text-sm">🧴</span>
        </div>
      )
    case 'tas-ransel':
      return (
        <div className={`${baseStyle} bg-[#fcedee] border-[#f9cbd0] text-[#78281f]`}>
          <span className="text-sm">🎒</span>
        </div>
      )
    case 'kapas-medis':
      return (
        <div className={`${baseStyle} bg-[#f4f6f7] border-[#d5dbdb] text-[#424949]`}>
          <span className="text-sm">🧻</span>
        </div>
      )
    case 'penghapus-joyko':
      return (
        <div className={`${baseStyle} bg-[#fbfcfc] border-[#eaeded] text-[#2c3e50]`}>
          <span className="text-xs font-bold">Joyko</span>
        </div>
      )
    case 'seragam-merah-putih':
      return (
        <div className={`${baseStyle} bg-[#fdedec] border-[#fadbd8] text-[#922b21]`}>
          <span className="text-sm">👕</span>
        </div>
      )
    case 'tikar-pandan':
      return (
        <div className={`${baseStyle} bg-[#f9ebea] border-[#f2d7d5] text-[#641e16]`}>
          <span className="text-sm">🎋</span>
        </div>
      )
    case 'pulpen-standard':
      return (
        <div className={`${baseStyle} bg-[#ebf5fb] border-[#d6eaf8] text-[#1f618d]`}>
          <span className="text-sm">✒️</span>
        </div>
      )
    default:
      return (
        <div className={`${baseStyle} bg-purple-50 border-purple-100 text-[#673ee8]`}>
          <Package className="w-4 h-4" />
        </div>
      )
  }
}

// Render Thumbnail Ukuran Besar untuk Form Tambah / Edit Produk
function ProductThumbnailLarge({ type }: { type?: ProductItem['imageType'] }) {
  const baseStyle =
    'w-full h-full flex flex-col items-center justify-center select-none'

  switch (type) {
    case 'buku-sidu':
      return (
        <div className={`${baseStyle} bg-[#f5efe6] text-[#4a3b32]`}>
          <span className="text-6xl sm:text-7xl mb-2">📓</span>
          <span className="text-xs sm:text-sm font-black tracking-widest uppercase text-[#735e52]">
            SiDU Book
          </span>
        </div>
      )
    case 'kain-kafan':
      return (
        <div className={`${baseStyle} bg-[#eef7f9] text-[#1e5b66]`}>
          <span className="text-6xl sm:text-7xl mb-2">🧵</span>
          <span className="text-xs sm:text-sm font-bold tracking-wider text-[#2d7d8c]">
            Kain Mori
          </span>
        </div>
      )
    case 'seragam-pramuka':
      return (
        <div className={`${baseStyle} bg-[#fef5e7] text-[#784612]`}>
          <span className="text-6xl sm:text-7xl mb-2">👔</span>
          <span className="text-xs sm:text-sm font-bold tracking-wider text-[#9a5b18]">
            Seragam Pramuka
          </span>
        </div>
      )
    case 'pensil-faber':
      return (
        <div className={`${baseStyle} bg-[#eafaf1] text-[#196f3d]`}>
          <span className="text-6xl sm:text-7xl mb-2">✏️</span>
          <span className="text-xs sm:text-sm font-black tracking-wider text-[#1e8449]">
            Faber Castell 2B
          </span>
        </div>
      )
    case 'spidol-snowman':
      return (
        <div className={`${baseStyle} bg-[#e8f4fc] text-[#1b4f72]`}>
          <span className="text-6xl sm:text-7xl mb-2">🖊️</span>
          <span className="text-xs sm:text-sm font-bold tracking-wider text-[#2471a3]">
            Snowman Marker
          </span>
        </div>
      )
    case 'minyak-wangi':
      return (
        <div className={`${baseStyle} bg-[#fef0f2] text-[#900c3f]`}>
          <span className="text-6xl sm:text-7xl mb-2">🧴</span>
          <span className="text-xs sm:text-sm font-bold tracking-wider text-[#b0134e]">
            Kasturi Oil
          </span>
        </div>
      )
    case 'tas-ransel':
      return (
        <div className={`${baseStyle} bg-[#fcedee] text-[#78281f]`}>
          <span className="text-6xl sm:text-7xl mb-2">🎒</span>
          <span className="text-xs sm:text-sm font-bold tracking-wider text-[#943126]">
            Backpack
          </span>
        </div>
      )
    case 'kapas-medis':
      return (
        <div className={`${baseStyle} bg-[#f4f6f7] text-[#424949]`}>
          <span className="text-6xl sm:text-7xl mb-2">🧻</span>
          <span className="text-xs sm:text-sm font-bold tracking-wider text-[#566573]">
            Kapas Gulung
          </span>
        </div>
      )
    case 'penghapus-joyko':
      return (
        <div className={`${baseStyle} bg-[#fbfcfc] text-[#2c3e50]`}>
          <span className="text-6xl sm:text-7xl mb-2">🧼</span>
          <span className="text-xs sm:text-sm font-black tracking-widest text-[#34495e]">
            JOYKO
          </span>
        </div>
      )
    case 'seragam-merah-putih':
      return (
        <div className={`${baseStyle} bg-[#fdedec] text-[#922b21]`}>
          <span className="text-6xl sm:text-7xl mb-2">👕</span>
          <span className="text-xs sm:text-sm font-bold tracking-wider text-[#b03a2e]">
            Merah Putih
          </span>
        </div>
      )
    case 'tikar-pandan':
      return (
        <div className={`${baseStyle} bg-[#f9ebea] text-[#641e16]`}>
          <span className="text-6xl sm:text-7xl mb-2">🎋</span>
          <span className="text-xs sm:text-sm font-bold tracking-wider text-[#7b241c]">
            Tikar Pandan
          </span>
        </div>
      )
    case 'pulpen-standard':
      return (
        <div className={`${baseStyle} bg-[#ebf5fb] text-[#1f618d]`}>
          <span className="text-6xl sm:text-7xl mb-2">✒️</span>
          <span className="text-xs sm:text-sm font-bold tracking-wider text-[#2980b9]">
            Standard AE7
          </span>
        </div>
      )
    default:
      return (
        <div className={`${baseStyle} bg-purple-50 text-[#673ee8]`}>
          <Package className="w-16 h-16 sm:w-20 sm:h-20 mb-2 stroke-[1.5]" />
          <span className="text-xs sm:text-sm font-semibold tracking-wider text-purple-600">
            Foto Produk
          </span>
        </div>
      )
  }
}

export function ProductListView(props: ProductListViewProps = {}) {
  const {
    effectiveMode,
    filteredProducts,
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    isFilterDropdownOpen,
    setIsFilterDropdownOpen,
    formNama,
    setFormNama,
    formKategori,
    setFormKategori,
    formHargaBeli,
    setFormHargaBeli,
    formHarga,
    setFormHarga,
    formStok,
    setFormStok,
    formErrors,
    fileInputRef,
    selectedImagePreview,
    previewType,
    isDragging,
    productToDelete,
    handleStartCreate,
    handleOpenEdit,
    handleCancel,
    handleFormSubmit,
    handleOpenDeleteConfirm,
    handleConfirmDelete,
    cancelDelete,
    handleFileChange,
    handleDrop,
    handleDragOver,
    handleDragLeave,
    removePhoto,
  } = useProductList(props)

  // State & Ref untuk Custom Dropdown Kategori Form & Filter
  const [isFormCategoryOpen, setIsFormCategoryOpen] = useState(false)
  const formCategoryDropdownRef = useRef<HTMLDivElement>(null)
  const filterDropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        formCategoryDropdownRef.current &&
        !formCategoryDropdownRef.current.contains(event.target as Node)
      ) {
        setIsFormCategoryOpen(false)
      }
      if (
        filterDropdownRef.current &&
        !filterDropdownRef.current.contains(event.target as Node)
      ) {
        setIsFilterDropdownOpen(false)
      }
    }
    if (isFormCategoryOpen || isFilterDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isFormCategoryOpen, isFilterDropdownOpen, setIsFilterDropdownOpen])

  // JIKA DALAM MODE TAMBAH ATAU EDIT PRODUK -> TAMPILKAN HALAMAN FORM FULL SCREEN
  if (effectiveMode === 'create' || effectiveMode === 'edit') {
    const hasPhoto = Boolean(selectedImagePreview || previewType)

    return (
      <div className="w-full flex-1 h-full min-h-0 bg-white rounded-[20px] p-4 sm:p-6 lg:p-7 shadow-[0_4px_24px_rgba(103,62,232,0.04)] border border-purple-100/50 select-none flex flex-col justify-between overflow-y-auto">
        <form onSubmit={handleFormSubmit} className="flex-1 flex flex-col justify-between min-h-0">
          <div className="flex flex-col gap-3.5 sm:gap-4.5 min-h-0">
            {/* Baris 1: Nama Produk & Kategori */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5">
              {/* Nama Produk */}
              <div>
                <label className="block text-xs sm:text-[13px] font-bold text-slate-700 mb-1.5">
                  Nama Produk
                </label>
                <input
                  type="text"
                  placeholder="Masukan nama produk"
                  value={formNama}
                  onChange={(e) => setFormNama(e.target.value)}
                  className={`w-full text-xs sm:text-sm px-3.5 py-2.5 sm:py-2.5 rounded-[15px] bg-[#f8f7fd] border focus:bg-white text-slate-800 placeholder:text-slate-400 outline-none transition-all ${
                    formErrors.namaProduk
                      ? 'border-rose-400 focus:border-rose-500'
                      : 'border-purple-100/80 focus:border-[#673ee8]'
                  }`}
                />
                {formErrors.namaProduk && (
                  <p className="text-rose-600 text-xs mt-1 font-medium">
                    {formErrors.namaProduk}
                  </p>
                )}
              </div>

              {/* Kategori Dropdown Custom */}
              <div>
                <label className="block text-xs sm:text-[13px] font-bold text-slate-700 mb-1.5">
                  Kategori
                </label>
                <div className="relative" ref={formCategoryDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setIsFormCategoryOpen((prev) => !prev)}
                    className={`w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-[15px] bg-[#f8f7fd] border focus:bg-white outline-none transition-all cursor-pointer flex items-center justify-between text-left ${
                      formErrors.kategori
                        ? 'border-rose-400 ring-1 ring-rose-200'
                        : isFormCategoryOpen
                        ? 'border-[#673ee8] bg-white ring-2 ring-purple-100/80'
                        : 'border-purple-100/80 hover:bg-white'
                    }`}
                  >
                    <span className={formKategori ? 'text-slate-800 font-semibold' : 'text-slate-400'}>
                      {formKategori === 'Perlengkapan Jenazah'
                        ? 'Peralatan Kematian'
                        : formKategori === 'Perlengkapan Sekolah'
                        ? 'Peralatan Sekolah'
                        : formKategori || 'Pilih Kategori Produk'}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                        isFormCategoryOpen ? 'rotate-180 text-[#673ee8]' : ''
                      }`}
                    />
                  </button>

                  {isFormCategoryOpen && (
                    <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-[18px] sm:rounded-[20px] shadow-[0_12px_36px_rgba(103,62,232,0.14)] border border-purple-100/90 p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                      {[
                        { id: 'Perlengkapan Jenazah', label: 'Peralatan Kematian' },
                        { id: 'ATK', label: 'ATK' },
                        { id: 'Perlengkapan Sekolah', label: 'Peralatan Sekolah' },
                      ].map((cat) => {
                        const isSelected = formKategori === cat.id
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => {
                              setFormKategori(cat.id)
                              setIsFormCategoryOpen(false)
                            }}
                            className={`w-full px-3.5 py-2.5 rounded-[12px] text-xs sm:text-[13px] font-semibold flex items-center justify-between cursor-pointer transition-colors text-left ${
                              isSelected
                                ? 'bg-[#f0e9fd] text-[#673ee8]'
                                : 'text-slate-700 hover:bg-[#faf8fe] hover:text-[#673ee8]'
                            }`}
                          >
                            <span>{cat.label}</span>
                            {isSelected && (
                              <Check className="w-4 h-4 text-[#673ee8]" />
                            )}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
                {formErrors.kategori && (
                  <p className="text-rose-600 text-xs mt-1 font-medium">
                    {formErrors.kategori}
                  </p>
                )}
              </div>
            </div>

            {/* Baris 2: Harga Modal, Harga Jual, & Stok */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              {/* Harga Modal (Beli) */}
              <div>
                <label className="block text-xs sm:text-[13px] font-bold text-slate-700 mb-1.5">
                  Harga Modal (Beli)
                </label>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs sm:text-sm text-slate-400 font-semibold pointer-events-none">
                    Rp
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="0"
                    value={formHargaBeli === '' ? '' : formHargaBeli.toLocaleString('id-ID')}
                    onChange={(e) => {
                      const raw = e.target.value.replace(/\D/g, '')
                      setFormHargaBeli(raw === '' ? '' : Number(raw))
                    }}
                    className={`w-full text-xs sm:text-sm pl-10 pr-3.5 py-2.5 sm:py-2.5 rounded-[15px] bg-[#f8f7fd] border focus:bg-white text-slate-800 placeholder:text-slate-400 outline-none transition-all ${
                      formErrors.hargaBeli
                        ? 'border-rose-400 focus:border-rose-500'
                        : 'border-purple-100/80 focus:border-[#673ee8]'
                    }`}
                  />
                </div>
                {formErrors.hargaBeli && (
                  <p className="text-rose-600 text-xs mt-1 font-medium">
                    {formErrors.hargaBeli}
                  </p>
                )}
              </div>

              {/* Harga Jual */}
              <div>
                <label className="block text-xs sm:text-[13px] font-bold text-slate-700 mb-1.5">
                  Harga Jual
                </label>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs sm:text-sm text-slate-400 font-semibold pointer-events-none">
                    Rp
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="0"
                    value={formHarga === '' ? '' : formHarga.toLocaleString('id-ID')}
                    onChange={(e) => {
                      const raw = e.target.value.replace(/\D/g, '')
                      setFormHarga(raw === '' ? '' : Number(raw))
                    }}
                    className={`w-full text-xs sm:text-sm pl-10 pr-3.5 py-2.5 sm:py-2.5 rounded-[15px] bg-[#f8f7fd] border focus:bg-white text-slate-800 placeholder:text-slate-400 outline-none transition-all ${
                      formErrors.harga
                        ? 'border-rose-400 focus:border-rose-500'
                        : 'border-purple-100/80 focus:border-[#673ee8]'
                    }`}
                  />
                </div>
                {formErrors.harga && (
                  <p className="text-rose-600 text-xs mt-1 font-medium">
                    {formErrors.harga}
                  </p>
                )}
              </div>

              {/* Stok */}
              <div>
                <label className="block text-xs sm:text-[13px] font-bold text-slate-700 mb-1.5">
                  Stok
                </label>
                <input
                  type="text"
                  placeholder="jumlah stok: 1pak"
                  value={formStok}
                  onChange={(e) => setFormStok(e.target.value)}
                  className={`w-full text-xs sm:text-sm px-3.5 py-2.5 sm:py-2.5 rounded-[15px] bg-[#f8f7fd] border focus:bg-white text-slate-800 placeholder:text-slate-400 outline-none transition-all ${
                    formErrors.stok
                      ? 'border-rose-400 focus:border-rose-500'
                      : 'border-purple-100/80 focus:border-[#673ee8]'
                  }`}
                />
                {formErrors.stok && (
                  <p className="text-rose-600 text-xs mt-1 font-medium">
                    {formErrors.stok}
                  </p>
                )}
              </div>
            </div>

            {/* Baris 3: Foto Produk */}
            <div>
              <label className="block text-xs sm:text-[13px] font-bold text-slate-700 mb-1.5">
                Foto Produk
              </label>

              <input
                type="file"
                ref={fileInputRef}
                accept="image/png, image/jpeg, image/webp"
                onChange={handleFileChange}
                className="hidden"
              />

              {hasPhoto ? (
                <div className="relative w-44 sm:w-52 rounded-[16px] border border-purple-200/80 bg-white overflow-hidden shadow-2xs flex flex-col">
                  {/* Area Pratinjau Foto: Bersih, putih, proporsional, tanpa border ganda */}
                  <div className="relative w-full h-40 sm:h-44 bg-white flex items-center justify-center group p-2">
                    {selectedImagePreview ? (
                      <img
                        src={selectedImagePreview}
                        alt={formNama || 'Pratinjau Foto Produk'}
                        className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-105"
                      />
                    ) : (
                      <ProductThumbnailLarge type={previewType} />
                    )}
                    <div className="absolute top-2 right-2 bg-emerald-500 text-white rounded-full p-1 shadow-xs">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  {/* Toolbar Tombol Aksi Foto */}
                  <div className="flex items-center justify-between gap-2 p-2 bg-[#faf8fe] border-t border-purple-100/80">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-[10px] bg-white hover:bg-purple-50 text-[#673ee8] text-xs font-semibold border border-purple-200/80 transition-all cursor-pointer shadow-2xs hover:shadow-xs"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Ganti Foto</span>
                    </button>

                    <button
                      type="button"
                      onClick={removePhoto}
                      className="flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-[10px] bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold border border-rose-200/60 transition-all cursor-pointer"
                      title="Hapus Foto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`w-full border-2 border-dashed rounded-[15px] p-6 sm:p-8 text-center cursor-pointer transition-all ${
                    isDragging
                      ? 'border-[#673ee8] bg-purple-50/70'
                      : 'border-purple-200/80 bg-[#faf8fe] hover:bg-purple-50/40'
                  }`}
                >
                  <div className="flex flex-col items-center">
                    <div className="w-10 h-10 rounded-[12px] bg-[#f0e9fd] text-[#673ee8] flex items-center justify-center mb-2 shadow-2xs">
                      <Camera className="w-5 h-5" />
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 font-semibold">
                      Seret foto ke sini atau unggah
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      PNG, JPG, atau WEBP (Maks. 2MB)
                    </p>
                  </div>
                </div>
              )}

              {formErrors.foto && (
                <p className="text-rose-600 text-xs mt-1.5 font-medium flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{formErrors.foto}</span>
                </p>
              )}
            </div>
          </div>

          {/* Baris Tombol Aksi Bawah: Batal & Simpan Produk */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-purple-100/60 mt-3 shrink-0">
            <button
              type="button"
              onClick={handleCancel}
              className="px-5 py-2.5 rounded-[15px] text-xs sm:text-[13px] font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-300/80 shadow-2xs transition-all cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-[15px] bg-[#673ee8] hover:bg-[#582bc4] text-white text-xs sm:text-[13px] font-bold shadow-md shadow-purple-600/20 transition-all cursor-pointer"
            >
              {effectiveMode === 'edit' ? 'Simpan Perubahan' : 'Simpan Produk'}
            </button>
          </div>
        </form>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 sm:gap-4 h-full min-h-0 select-none pb-1 overflow-hidden">
      {/* 1. Bar Kontrol: Search Bar, Tombol Filter, & Tombol Tambah Produk */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3 shrink-0">
        {/* Kolom Kiri: Input Pencarian */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama produk, SKU, atau kategori..."
            className="w-full pl-9 pr-4 py-2.5 text-xs rounded-[15px] bg-white border border-purple-100/80 shadow-[0_2px_12px_rgba(103,62,232,0.04)] focus:outline-none focus:border-[#673ee8] text-slate-800 placeholder:text-slate-400 transition-all"
          />
        </div>

        {/* Kolom Kanan: Tombol Filter & Tambah Produk */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 self-end sm:self-auto">
          {/* Tombol Dropdown Filter Kategori */}
          <div className="relative shrink-0" ref={filterDropdownRef}>
            <button
              type="button"
              onClick={() => setIsFilterDropdownOpen((prev) => !prev)}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-[15px] bg-[#faf8fe] border border-purple-100/80 hover:bg-white text-xs font-semibold text-slate-700 transition-all cursor-pointer shadow-2xs shrink-0"
            >
              <span>
                {categoryFilter === 'semua'
                  ? 'Semua Kategori'
                  : categoryFilter === 'Perlengkapan Jenazah'
                  ? 'Peralatan Kematian'
                  : categoryFilter === 'Perlengkapan Sekolah'
                  ? 'Peralatan Sekolah'
                  : categoryFilter}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                  isFilterDropdownOpen ? 'rotate-180 text-[#673ee8]' : ''
                }`}
              />
            </button>

            {/* Dropdown Filter: Persis seperti uploaded_media_1795193068286.png */}
            {isFilterDropdownOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-52 bg-white rounded-[18px] sm:rounded-[20px] shadow-[0_12px_36px_rgba(103,62,232,0.14)] border border-purple-100/90 p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                {[
                  { id: 'semua', label: 'Semua Kategori' },
                  { id: 'Perlengkapan Jenazah', label: 'Peralatan Kematian' },
                  { id: 'ATK', label: 'ATK' },
                  { id: 'Perlengkapan Sekolah', label: 'Peralatan Sekolah' },
                ].map((cat) => {
                  const isSelected = categoryFilter === cat.id
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setCategoryFilter(cat.id)
                        setIsFilterDropdownOpen(false)
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-[12px] text-xs sm:text-[13px] font-semibold flex items-center justify-between cursor-pointer transition-colors text-left ${
                        isSelected
                          ? 'bg-[#f0e9fd] text-[#673ee8]'
                          : 'text-slate-700 hover:bg-[#faf8fe] hover:text-[#673ee8]'
                      }`}
                    >
                      <span>{cat.label}</span>
                      {isSelected && (
                        <Check className="w-4 h-4 text-[#673ee8]" />
                      )}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Tombol Tambah Produk */}
          <button
            type="button"
            onClick={handleStartCreate}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-[15px] bg-[#673ee8] hover:bg-[#582bc4] text-white text-xs font-semibold shadow-md shadow-purple-600/20 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Produk</span>
          </button>
        </div>
      </div>

      {/* 2. Kartu Tabel Produk: Full Width, Border 15px, Scrollable Table */}
      <div className="flex-1 bg-white rounded-[15px] p-3 sm:p-4 lg:p-5 shadow-[0_4px_24px_rgba(103,62,232,0.04)] border border-purple-100/40 flex flex-col min-h-0 overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="h-full flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#faf8fe] rounded-[15px] border border-purple-100/60 my-1">
            <div className="w-12 h-12 rounded-[15px] bg-[#f0e9fd] text-[#673ee8] flex items-center justify-center mb-3 shadow-2xs">
              <Package className="w-6 h-6 stroke-[1.8]" />
            </div>
            <p className="text-sm sm:text-base font-bold text-slate-800">
              {searchQuery || categoryFilter !== 'semua'
                ? 'Produk tidak ditemukan'
                : 'Belum ada produk di inventaris'}
            </p>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              {searchQuery || categoryFilter !== 'semua'
                ? 'Coba gunakan kata kunci lain atau bersihkan filter kategori'
                : 'Klik tombol "Tambah Produk" di atas untuk menambahkan barang pertama Anda'}
            </p>
            {(searchQuery || categoryFilter !== 'semua') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('')
                  setCategoryFilter('semua')
                }}
                className="mt-3 px-3.5 py-1.5 rounded-[10px] bg-[#673ee8] text-white text-xs font-semibold cursor-pointer shadow-xs active:scale-95 transition-all"
              >
                Reset Pencarian &amp; Filter
              </button>
            )}
          </div>
        ) : (
          <div className="flex-1 min-h-0 overflow-x-auto overflow-y-auto pr-1">
            <table className="w-full min-w-[700px] text-left text-xs border-collapse">
              <thead className="sticky top-0 z-10 bg-white">
                <tr className="bg-[#f0e9fd] text-[#673ee8] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-3 px-3 text-center w-12 rounded-l-[15px]">NO.</th>
                  <th className="py-3 px-3 text-center w-16">GAMBAR</th>
                  <th className="py-3 px-4 text-left min-w-[150px]">NAMA PRODUK</th>
                  <th className="py-3 px-4 text-left w-36">KATEGORI</th>
                  <th className="py-3 px-3 text-center w-28">HARGA</th>
                  <th className="py-3 px-3 text-center w-28">STOK</th>
                  <th className="py-3 px-3 text-center w-20 rounded-r-[15px]">AKSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/80">
                {filteredProducts.map((item) => {
                  const isOutOfStock = item.stokJumlah === 0
                  const isJenazahOrRoll =
                    item.kategori === 'Perlengkapan Jenazah' ||
                    item.stokSatuan === 'Roll' ||
                    item.stokSatuan === 'Botol' ||
                    item.stokSatuan === 'Lembar'

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#faf8fe] transition-colors"
                    >
                      {/* NO */}
                      <td className="py-3.5 px-3 text-center text-slate-500 font-medium w-12">
                        {item.no}
                      </td>

                      {/* GAMBAR */}
                      <td className="py-2.5 px-3 text-center w-16">
                        <div className="flex justify-center">
                          <ProductThumbnail
                            type={item.imageType}
                            customImageUrl={item.customImageUrl}
                          />
                        </div>
                      </td>

                      {/* NAMA PRODUK */}
                      <td className="py-3.5 px-4 text-left min-w-[150px]">
                        <p className="font-bold text-xs sm:text-[13px] text-slate-800">
                          {item.namaProduk}
                        </p>
                      </td>

                      {/* KATEGORI */}
                      <td className="py-3.5 px-4 text-left w-36 whitespace-nowrap">
                        <span className="inline-block px-3 py-1 rounded-[15px] text-[11px] font-semibold bg-[#f0e9fd] text-[#673ee8]">
                          {item.kategori}
                        </span>
                      </td>

                      {/* HARGA */}
                      <td className="py-3.5 px-3 text-center font-bold text-slate-800 text-xs sm:text-[13px] w-28 whitespace-nowrap">
                        Rp {item.harga.toLocaleString('id-ID')}
                      </td>

                      {/* STOK DENGAN PILL BERWARNA */}
                      <td className="py-3.5 px-3 text-center w-28 whitespace-nowrap">
                        <span
                          className={`inline-block px-3 py-1 rounded-[15px] text-[11px] font-bold ${
                            isOutOfStock
                              ? 'bg-rose-100 text-rose-700'
                              : isJenazahOrRoll
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-[#f0e9fd] text-[#673ee8]'
                          }`}
                        >
                          {item.stokText || `${item.stokJumlah} ${item.stokSatuan}`}
                        </span>
                      </td>

                      {/* AKSI: EDIT & HAPUS */}
                      <td className="py-3.5 px-3 text-center w-20">
                        <div className="flex items-center justify-center gap-1.5 sm:gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(item)}
                            title="Edit Produk"
                            className="p-1.5 rounded-[8px] text-[#673ee8] hover:bg-purple-100 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenDeleteConfirm(item)}
                            title="Hapus Produk"
                            className="p-1.5 rounded-[8px] text-rose-500 hover:bg-rose-100 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* POPUP MODAL KONFIRMASI HAPUS PRODUK: DIPORTAL KE BODY, FULL CENTER, BACKGROUND GELAP NON-BLUR */}
      {productToDelete &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-black/50 flex items-center justify-center p-4"
            onClick={cancelDelete}
          >
            <div
              className="bg-white rounded-[20px] shadow-[0_20px_50px_rgba(0,0,0,0.35)] border border-slate-100 h-[200px] max-w-[340px] w-full flex flex-col justify-center items-center text-center select-none p-5 sm:px-6"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Grup Ikon & Teks Pertanyaan (Jarak Rapat) */}
              <div className="flex flex-col items-center gap-1.5 sm:gap-2">
                {/* Ikon Peringatan Segitiga Merah */}
                <div className="flex items-center justify-center text-[#b91c1c]">
                  <svg
                    viewBox="0 0 72 72"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-[50px] h-[50px] text-[#b91c1c] drop-shadow-[0_2px_6px_rgba(185,28,28,0.12)]"
                  >
                    <path
                      d="M 31.60 15.20 A 5 5 0 0 1 40.40 15.20 L 61.04 53.63 A 5 5 0 0 1 56.64 61.00 L 15.36 61.00 A 5 5 0 0 1 10.96 53.63 Z"
                      stroke="currentColor"
                      strokeWidth="3.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <line
                      x1="36"
                      y1="25"
                      x2="36"
                      y2="38"
                      stroke="currentColor"
                      strokeWidth="3.6"
                      strokeLinecap="round"
                    />
                    <circle
                      cx="36"
                      cy="48"
                      r="2"
                      fill="currentColor"
                    />
                  </svg>
                </div>

                {/* Teks Pertanyaan */}
                <h3 className="text-slate-900 font-bold text-sm leading-snug">
                  Apakah anda yakin ingin
                  <br />
                  menghapus produk ini?
                </h3>
              </div>

              {/* Tombol Aksi: Batal & Hapus (Jarak Rapat dengan Teks) */}
              <div className="grid grid-cols-2 gap-3 w-full mt-3.5 sm:mt-4">
                <button
                  type="button"
                  onClick={cancelDelete}
                  className="w-full py-2 px-4 rounded-[12px] bg-white border border-slate-300/80 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="w-full py-2 px-4 rounded-[12px] bg-[#b91c1c] hover:bg-[#991b1b] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
                >
                  Hapus
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  )
}

export default ProductListView
