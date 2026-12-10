import { Outlet, ScrollRestoration } from 'react-router'
import { RequireRole } from '../features/account/RequireRole'
import { Eyebrow } from '../shared/ui/eyebrow'
import { SiteHeader } from './SiteHeader'

function SiteFooter() {
  return (
    <footer className="bg-charcoal text-[color-mix(in_srgb,var(--color-white)_73%,var(--color-charcoal))]">
      <div className="page-width flex min-h-[85px] flex-wrap items-center justify-between gap-x-[18px] gap-y-[9px] py-[18px] text-[0.78rem]">
        <strong className="tracking-[0.16em] text-white">HOTEL BOOKING SYSTEM</strong>
        <span>Single-hotel booking · Pay at the hotel · Demo content</span>
      </div>
    </footer>
  )
}

export function RootLayout() {
  return (
    <>
      <a href="#main" className="fixed top-3 left-3 z-50 bg-lime px-4 py-2.5 text-charcoal not-focus:[clip-path:inset(50%)]">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <SiteFooter />
      <ScrollRestoration />
    </>
  )
}

export function StaffLayout() {
  return (
    <div className="page-width min-h-[calc(100vh-168px)] py-[clamp(35px,6vw,82px)]">
      <RequireRole role="staff">
        <div className="rounded-lg border border-border border-t-4 border-t-green bg-card p-[clamp(25px,5vw,55px)]">
          <Eyebrow>Hotel operations</Eyebrow>
          <h1 className="display-heading mt-[9px] text-[clamp(2.7rem,6vw,5rem)]">Staff dashboard</h1>
          <p className="mt-3 text-muted-foreground">Review arrivals and manage nightly rates. Floors, room assignment and room blocks arrive with backend phase 5.</p>
        </div>
        <div className="mt-8">
          <Outlet />
        </div>
      </RequireRole>
    </div>
  )
}
