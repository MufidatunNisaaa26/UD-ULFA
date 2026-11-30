import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

// Bersihkan data dummy lama dari LocalStorage agar bersih & sinkron murni dengan Backend API
const STORAGE_VERSION_KEY = 'udulfa_api_sync_clean_v1'
if (typeof window !== 'undefined') {
  if (!localStorage.getItem(STORAGE_VERSION_KEY)) {
    localStorage.removeItem('udulfa_local_products')
    localStorage.removeItem('udulfa_local_completed_transactions_v1')
    localStorage.removeItem('udulfa_finance_records_v1')
    localStorage.removeItem('udulfa_local_expenses')
    localStorage.setItem(STORAGE_VERSION_KEY, 'true')
  }
}

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Failed to find root element')
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
