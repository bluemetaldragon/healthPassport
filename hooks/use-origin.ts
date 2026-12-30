'use client'

import { useEffect, useState } from 'react'

export function useOrigin(fallback: string) {
  const [origin, setOrigin] = useState(fallback)

  useEffect(() => {
    setOrigin(window.location.origin)
  }, [])

  return origin
}
