import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import Layout from './app/Layout'
import { routes } from './app/routes'
import { applyTheme, useSettings } from './stores/settings'
import './stores/auth'
import './lib/install'
import { registerSW } from 'virtual:pwa-register'

registerSW({
  immediate: true,
  onRegisteredSW(_url, reg) {
    if (!reg) return
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && navigator.onLine) void reg.update().catch(() => undefined)
    })
  },
})

applyTheme(useSettings.getState().theme)
useSettings.subscribe((s, p) => s.theme !== p.theme && applyTheme(s.theme))
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme(useSettings.getState().theme))

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 1000 * 60 * 60, gcTime: 1000 * 60 * 60 * 24, retry: 1, refetchOnWindowFocus: false } },
})

const router = createBrowserRouter([{ path: '/', element: <Layout />, children: routes }])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
