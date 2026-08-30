import { RouterProvider } from 'react-router-dom'
import { router } from './router'
import { ToastViewport } from '@/components/ui/ToastViewport'
import { useGlobalTickers } from '@/hooks/useGlobalTickers'

export default function App() {
  useGlobalTickers()
  return (
    <>
      <RouterProvider router={router} />
      <ToastViewport />
    </>
  )
}
