import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { Providers } from './app/providers'
import { createQueryClient } from './app/query-client'
import { routes } from './app/routes'
import type { MockMode } from './mocks/handlers'
import './shared/styles/index.css'

async function enableMocks() {
  const mode = (import.meta.env.VITE_API_MOCKS ?? (import.meta.env.DEV ? 'partial' : 'off')) as MockMode
  if (mode === 'off') return
  const { startMocks } = await import('./mocks/browser')
  await startMocks(mode)
}

enableMocks().then(() => {
  const router = createBrowserRouter(routes)
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Providers client={createQueryClient()}>
        <RouterProvider router={router} />
      </Providers>
    </StrictMode>,
  )
})
