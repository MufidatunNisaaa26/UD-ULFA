import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../../services/api'
import {
  forgotPasswordSchema,
  type ForgotPasswordFormData,
} from '../schemas/forgotPasswordSchema'

function normalizePhoneDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (digits.startsWith('62')) return digits.slice(2)
  if (digits.startsWith('0')) return digits.slice(1)
  return digits
}

export function useForgotPassword() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState<ForgotPasswordFormData>({
    idKasir: '',
    method: 'whatsapp',
    phoneNumber: '',
    email: '',
  })

  const [errors, setErrors] = useState<Partial<Record<keyof ForgotPasswordFormData, string>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isOtpSent, setIsOtpSent] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const showToast = (message: string) => {
    setToastMessage(message)
    setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev))
    }, 4000)
  }

  const setMethod = (method: 'whatsapp' | 'email') => {
    setFormData((prev) => ({
      ...prev,
      method,
    }))
    setErrors({})
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))

    if (errors[name as keyof ForgotPasswordFormData]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }))
    }
  }

  const handleBackToLogin = () => {
    navigate('/login')
  }

  const handleContactSupervisor = () => {
    showToast('📞 Silakan hubungi Admin/Owner UD Ulfa untuk bantuan pemulihan akun.')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})

    const result = forgotPasswordSchema.safeParse(formData)
    if (!result.success) {
      const fieldErrors: Partial<Record<keyof ForgotPasswordFormData, string>> = {}
      for (const issue of result.error.issues) {
        const path = issue.path[0] as keyof ForgotPasswordFormData
        if (path && !fieldErrors[path]) {
          fieldErrors[path] = issue.message
        }
      }
      setErrors(fieldErrors)
      return
    }

    setIsSubmitting(true)

    const isEmailMethod = formData.method === 'email'
    const normalizedPhone = normalizePhoneDigits(formData.phoneNumber || '')
    const displayTarget = isEmailMethod
      ? (formData.email || '').trim()
      : `+62 ${normalizedPhone}`

    const akunPayload = isEmailMethod
      ? (formData.email || '').trim()
      : `0${normalizedPhone}`

    sessionStorage.setItem('udulfa_reset_akun', akunPayload)
    sessionStorage.setItem('udulfa_reset_email', akunPayload)
    sessionStorage.setItem('udulfa_reset_method', formData.method)
    sessionStorage.setItem('udulfa_reset_target', displayTarget)
    sessionStorage.removeItem('udulfa_server_otp')

    api.auth
      .lupaPassword(akunPayload)
      .then((res) => {
        setIsSubmitting(false)
        setIsOtpSent(true)
        if (res.otp) {
          sessionStorage.setItem('udulfa_server_otp', res.otp)
        }
        const label = isEmailMethod
          ? `email ${displayTarget}`
          : `WhatsApp ${displayTarget}`
        showToast(
          res.otp
            ? `📲 Kode OTP (${res.otp}) dikirimkan ke ${label}!`
            : res.message || `📲 Permintaan OTP telah dikirimkan ke ${label}!`
        )
        setTimeout(() => {
          navigate('/verify-otp')
        }, 700)
      })
      .catch((err: any) => {
        setIsSubmitting(false)
        showToast(
          `⚠️ ${err.message || 'Gagal menghubungi server OTP. Silakan coba lagi.'}`
        )
      })
  }

  return {
    formData,
    errors,
    isSubmitting,
    isOtpSent,
    toastMessage,
    setMethod,
    handleInputChange,
    handleBackToLogin,
    handleContactSupervisor,
    handleSubmit,
  }
}
