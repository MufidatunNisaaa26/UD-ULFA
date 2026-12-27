import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../../services/api'
import { otpSchema } from '../schemas/otpSchema'

export function useOtpVerification() {
  const navigate = useNavigate()
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', ''])
  const [activeIndex, setActiveIndex] = useState<number>(0)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const [resetMethod] = useState<'whatsapp' | 'email'>(() => {
    const saved = sessionStorage.getItem('udulfa_reset_method')
    return saved === 'email' ? 'email' : 'whatsapp'
  })

  const [resetTarget] = useState<string>(() => {
    const saved = sessionStorage.getItem('udulfa_reset_target')
    return saved || 'kontak terdaftar Anda'
  })

  // Jika server backend mengembalikan OTP di response (mode pengujian RESET_TOKEN_DI_RESPONSE=true)
  const [serverOtp, setServerOtp] = useState<string | null>(() =>
    sessionStorage.getItem('udulfa_server_otp')
  )

  // Timer kedaluwarsa sesi OTP (10 menit sesuai spesifikasi backend)
  const [expireSeconds, setExpireSeconds] = useState(600)
  // Timer kirim ulang (60 detik sesuai rate limit backend)
  const [resendSeconds, setResendSeconds] = useState(60)

  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  const showToast = (message: string) => {
    setToastMessage(message)
    setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev))
    }, 4000)
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setExpireSeconds((prev) => (prev > 0 ? prev - 1 : 0))
      setResendSeconds((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (inputRefs.current[activeIndex]) {
      inputRefs.current[activeIndex]?.focus()
    }
  }, [activeIndex])

  const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  }

  const handleDigitChange = (index: number, value: string) => {
    setError(null)
    const cleaned = value.replace(/\D/g, '')

    if (cleaned.length <= 1) {
      const newDigits = [...otpDigits]
      newDigits[index] = cleaned
      setOtpDigits(newDigits)

      if (cleaned && index < 5) {
        setActiveIndex(index + 1)
      }
      return
    }

    const pasted = cleaned.slice(0, 6).split('')
    const newDigits = [...otpDigits]
    pasted.forEach((char, i) => {
      if (index + i < 6) {
        newDigits[index + i] = char
      }
    })
    setOtpDigits(newDigits)
    const nextIndex = Math.min(index + pasted.length, 5)
    setActiveIndex(nextIndex)
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!otpDigits[index] && index > 0) {
        const newDigits = [...otpDigits]
        newDigits[index - 1] = ''
        setOtpDigits(newDigits)
        setActiveIndex(index - 1)
      } else {
        const newDigits = [...otpDigits]
        newDigits[index] = ''
        setOtpDigits(newDigits)
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      setActiveIndex(index - 1)
    } else if (e.key === 'ArrowRight' && index < 5) {
      setActiveIndex(index + 1)
    }
  }

  const handleResendOtp = async () => {
    if (resendSeconds > 0) {
      return
    }
    const akun = sessionStorage.getItem('udulfa_reset_akun') || ''
    if (!akun) {
      showToast('⚠️ Silakan masukkan kembali email atau nomor pada halaman Lupa Kata Sandi.')
      return
    }

    setResendSeconds(60)
    setExpireSeconds(600)
    setOtpDigits(['', '', '', '', '', ''])
    setActiveIndex(0)
    setError(null)

    try {
      const res = await api.auth.lupaPassword(akun)
      if (res.otp) {
        setServerOtp(res.otp)
        sessionStorage.setItem('udulfa_server_otp', res.otp)
      }
      showToast(
        res.message ||
          `📲 Permintaan kirim ulang OTP telah dikirim ke ${resetTarget}.`
      )
    } catch (err: any) {
      showToast(err.message || 'Gagal mengirim ulang kode OTP.')
    }
  }

  const handleAlternateVoiceSms = () => {
    showToast(`📞 Mengirimkan kode verifikasi ke ${resetTarget}...`)
  }

  const handleBackToLogin = () => {
    navigate('/forgot-password')
  }

  const handleEditPhoneNumber = () => {
    navigate('/forgot-password')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const fullOtp = otpDigits.join('')
    const result = otpSchema.safeParse({ otp: fullOtp })

    if (!result.success) {
      setError(result.error.issues[0]?.message || 'Lengkapi 6 digit kode OTP.')
      return
    }

    // Jika backend menyertakan OTP mode uji, cocokkan langsung
    if (serverOtp && fullOtp !== serverOtp) {
      setError('Kode OTP tidak cocok dengan kode dari server.')
      showToast('❌ Kode OTP tidak cocok!')
      return
    }

    setIsSubmitting(true)
    sessionStorage.setItem('udulfa_reset_otp', fullOtp)
    setTimeout(() => {
      setIsSubmitting(false)
      showToast('✅ Kode OTP disimpan! Lanjutkan membuat kata sandi baru...')
      setTimeout(() => {
        navigate('/reset-password')
      }, 500)
    }, 400)
  }

  return {
    otpDigits,
    activeIndex,
    error,
    isSubmitting,
    toastMessage,
    resetMethod,
    resetTarget,
    expireSeconds,
    resendSeconds,
    inputRefs,
    formatTime,
    setActiveIndex,
    handleDigitChange,
    handleKeyDown,
    handleResendOtp,
    handleAlternateVoiceSms,
    handleBackToLogin,
    handleEditPhoneNumber,
    handleSubmit,
  }
}
