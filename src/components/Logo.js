
'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'

export default function Logo({
  width = 160,
  height = 45,
  className = '',
}) {
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const syncTheme = () => {
      setDark(
        document.documentElement.classList.contains('dark')
      )
    }

    syncTheme()

    window.addEventListener('storage', syncTheme)
    window.addEventListener('talentlink-theme-change', syncTheme)

    return () => {
      window.removeEventListener('storage', syncTheme)
      window.removeEventListener('talentlink-theme-change', syncTheme)
    }
  }, [])

  return (
    <Image
      src={
        dark
          ? '/images/logo-white.jpeg'
          : '/images/logo-green.jpeg'
      }
      alt="TalentLink"
      width={width}
      height={height}
      className={`object-contain ${className}`}
      priority
    />
  )
}
