import { Link } from 'react-router'
import { Button } from '../shared/ui/button'

export function NotFoundPage() {
  return (
    <section className="page-width min-h-[50vh] py-16">
      <h1 className="display-heading text-[clamp(2.7rem,6vw,5rem)]">Page not found</h1>
      <p className="mt-4 text-muted-foreground">The page you were looking for does not exist.</p>
      <Button asChild className="mt-6"><Link to="/">Back to the hotel <span aria-hidden="true">↗</span></Link></Button>
    </section>
  )
}
