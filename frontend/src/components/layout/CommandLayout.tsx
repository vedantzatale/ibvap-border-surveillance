import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { DemoControlPanel } from '@/components/demo/DemoControlPanel'

export function CommandLayout() {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-base-950 text-ink-200">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="relative min-h-0 flex-1 overflow-y-auto pb-14">
          <Outlet />
        </main>
      </div>
      <DemoControlPanel />
    </div>
  )
}
