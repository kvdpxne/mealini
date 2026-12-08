export type ErrorParams = Record<string, unknown>

export class AppError extends Error {
  public readonly code: string
  public readonly params: ErrorParams

  constructor(code: string, params: ErrorParams = {}) {
    super(code)
    this.name = 'AppError'
    this.code = code
    this.params = params
  }
}

/** Klasyfikuje błąd Supabase (PostgrestError) na kod aplikacyjny. */
export function classifyDbError(
  code: string | undefined,
  fallback: string = 'ERR_UNKNOWN',
): string {
  switch (code) {
    case '23505':
      return 'ERR_DUPLICATE'
    case '23503':
      return 'ERR_INVALID_REFERENCE'
    case '23514':
      return 'ERR_INVALID_DATA'
    case '42501':
      return 'ERR_PERMISSION_DENIED'
    case 'P0HML':
      return 'ERR_HOUSEHOLD_LIMIT'
    default:
      return fallback
  }
}