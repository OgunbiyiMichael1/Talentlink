'use client'

import { useEffect, useState } from 'react'

export default function ThemeToggle({ className = '' }) {
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const syncTheme = () => {
      setDark(document.documentElement.classList.contains('dark'))
    }

    syncTheme()
    window.addEventListener('storage', syncTheme)
    window.addEventListener('talentlink-theme-change', syncTheme)

    return () => {
      window.removeEventListener('storage', syncTheme)
      window.removeEventListener('talentlink-theme-change', syncTheme)
    }
  }, [])

  function toggleTheme() {
    const nextDark = !document.documentElement.classList.contains('dark')
    document.documentElement.classList.toggle('dark', nextDark)
    localStorage.setItem('theme', nextDark ? 'dark' : 'light')
    setDark(nextDark)
    window.dispatchEvent(new Event('talentlink-theme-change'))
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={`rounded-lg bg-[#D9D9D9] p-2 text-[#222222] transition-colors dark:bg-[#014421] dark:text-white ${className}`}
    >
      <span aria-hidden="true">{dark ? '☀️' : '🌙'}</span>
    </button>
  )
}
