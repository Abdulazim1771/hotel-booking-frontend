import { Link, NavLink, useLocation } from 'react-router'
import { hotel } from '../content/hotel'
import { useSession, useSignOut } from '../features/account/session'
import { cn } from '../shared/lib/cn'
import { Button } from '../shared/ui/button'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'relative inline-flex min-h-[46px] items-center px-[3px] text-[0.88rem] font-semibold whitespace-nowrap text-muted-foreground hover:text-foreground',
    isActive && 'text-foreground after:absolute after:inset-x-[3px] after:bottom-[3px] after:h-0.5 after:bg-green',
  )

export function SiteHeader() {
  const { pathname } = useLocation()
  const session = useSession()
  const signOut = useSignOut()
  const inStaff = pathname.startsWith('/staff')

  return (
    <header className="border-b border-border">
      <div className="mx-auto grid min-h-[73px] max-w-[1600px] grid-cols-2 items-center gap-x-3 px-[var(--gutter)] pt-2 md:grid-cols-[1fr_auto_1fr] md:gap-4 md:pt-0">
        <Link to="/" className="flex min-h-[46px] items-center gap-2.5 justify-self-start text-base font-extrabold tracking-[0.18em]">
          <span aria-hidden="true" className="flex size-[35px] items-center justify-center gap-[3px] rounded-sm bg-lime">
            <i className="h-[13px] w-0.5 -skew-x-[13deg] bg-charcoal" />
            <i className="h-[19px] w-0.5 -skew-x-[13deg] bg-charcoal" />
            <i className="h-[13px] w-0.5 -skew-x-[13deg] bg-charcoal" />
          </span>
          <span>{hotel.name} <span className="block text-[0.55rem] leading-none tracking-[0.25em]">{hotel.subName}</span><span className="sr-only">, home</span></span>
        </Link>
        <nav aria-label={inStaff ? 'Staff navigation' : 'Guest navigation'} className="col-span-2 row-start-2 flex items-center gap-6 md:col-span-1 md:col-start-2 md:row-start-1 md:gap-[clamp(12px,3vw,39px)]">
          {inStaff ? (
            <>
              <NavLink to="/staff/arrivals" className={navLinkClass}>Arrivals</NavLink>
              <NavLink to="/staff/rates" className={navLinkClass}>Room rates</NavLink>
            </>
          ) : (
            <>
              <NavLink to="/" end className={navLinkClass}>The hotel</NavLink>
              <NavLink to="/rooms" className={navLinkClass}>Rooms &amp; Suites</NavLink>
              <NavLink to="/my-bookings" className={navLinkClass}>My bookings</NavLink>
            </>
          )}
        </nav>
        <div className="flex items-center gap-2 justify-self-end">
          {session.data && (
            <Button variant="ghost" size="sm" onClick={() => signOut.mutate()} disabled={signOut.isPending}>
              Sign out <span className="sr-only">{session.data.name}</span>
            </Button>
          )}
          <Button asChild variant="outline">
            <Link to={inStaff ? '/' : '/staff/arrivals'}>
              {inStaff ? 'Guest view' : 'Staff view'} <span aria-hidden="true">↗</span>
            </Link>
          </Button>
        </div>
      </div>
    </header>
  )
}
