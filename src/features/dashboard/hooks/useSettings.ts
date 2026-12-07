import { useState, useEffect } from 'react'
import { useSettingsStore } from '../stores/useSettingsStore'
import { profileUpdateSchema } from '../schemas/settingsSchema'

export function useSettings() {
  const {
    accountInfo,
    securityInfo,
    isLoadingProfile,
    fetchProfile,
    updateProfile,
  } = useSettingsStore()

  useEffect(() => {
    fetchProfile()
  }, [fetchProfile])

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev))
    }, 4000)
  }

  // Edit Profil State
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

  return {
    accountInfo,
    securityInfo,
    isLoadingProfile,
    toastMessage,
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
  }
}
