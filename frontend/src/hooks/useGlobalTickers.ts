import { useEffect } from 'react'
import { useCameraStore } from '@/store/cameraStore'

/** Background housekeeping ticks — pruning expired detection overlays — mounted once at app root. */
export function useGlobalTickers() {
  useEffect(() => {
    const id = setInterval(() => {
      useCameraStore.getState().pruneExpiredOverlays()
    }, 1000)
    return () => clearInterval(id)
  }, [])
}
