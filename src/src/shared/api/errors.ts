/** Problem details as ASP.NET Core returns them for 400s (`errors` keyed by field). */
export interface ProblemDetails {
  type?: string | null
  title?: string | null
  status?: number | null
  detail?: string | null
  code?: string
  errors?: Record<string, string[]>
  [key: string]: unknown
}

/** 409 codes from the Reservations API guide. */
export type ConflictCode = 'sold_out' | 'price_changed' | 'idempotency_key_reused' | 'cancellation_closed'

/** 409 problem details for booking writes: `total` and `currency` come with `price_changed`. */
export interface BookingConflict extends ProblemDetails {
  code: ConflictCode
  total?: number
  currency?: string
}

export type ApiErrorKind = 'validation' | 'unauthorized' | 'forbidden' | 'conflict' | 'not-implemented' | 'network' | 'server'

export class ApiError extends Error {
  readonly status: number
  readonly problem: ProblemDetails | undefined
  readonly kind: ApiErrorKind

  constructor(status: number, problem?: ProblemDetails) {
    super(problem?.title ?? problem?.detail ?? `Request failed with status ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.problem = problem
    this.kind = kindFor(status)
  }

  /** The 409 problem details, when this is a conflict. */
  get conflict(): BookingConflict | undefined {
    return this.kind === 'conflict' && typeof this.problem?.code === 'string' ? (this.problem as BookingConflict) : undefined
  }

  /** First message for a field, matching the backend's camelCase or PascalCase key. */
  fieldError(field: string): string | undefined {
    const errors = this.problem?.errors
    if (!errors) return undefined
    const key = Object.keys(errors).find((name) => name.toLowerCase() === field.toLowerCase())
    return key ? errors[key]?.[0] : undefined
  }
}

function kindFor(status: number): ApiErrorKind {
  if (status === 0) return 'network'
  if (status === 400) return 'validation'
  if (status === 401) return 'unauthorized'
  if (status === 403) return 'forbidden'
  if (status === 409) return 'conflict'
  if (status === 501) return 'not-implemented'
  return 'server'
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}
