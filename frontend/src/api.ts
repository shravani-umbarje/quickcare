// API client for the REAL backend (backend/, Node + PostgreSQL). Envelope: success {data}, error {error:{code,message}}.
// Endpoints the backend does not have yet (home care, lab, hospital capacity/pre-admissions/transfers/documents/profile)
// go to dev-stubs/ via STUB_PATHS. When the backend gets a real one, delete its prefix from STUB_PATHS.
const env = (import.meta as any).env ?? {}
const API: string = env.VITE_API_BASE ?? 'http://localhost:4001/api'
const STUB: string = env.VITE_STUB_BASE ?? 'http://localhost:4003/api'
const STUB_PATHS = /^\/(homecare|lab|hospital)\//
export type Role = 'patient' | 'ops' | 'admin'
export type User = { id: string; name: string; email?: string; role: Role }
export class ApiError extends Error { constructor(public status: number, message: string, public code = '') { super(message) } }
export const getUser = (): User | null => { try { return JSON.parse(sessionStorage.getItem('user') || 'null') } catch { return null } }
export const setSession = (token: string, user: User) => { sessionStorage.setItem('token', token); sessionStorage.setItem('user', JSON.stringify(user)) }
export const signOut = () => { sessionStorage.clear(); location.reload() }
export const phoneOk = (v: string) => /^[6-9]\d{9}$/.test(v.replace(/[\s-]/g, '').replace(/^\+91/, ''))

export async function api<T = any>(path: string, opts: { method?: string; body?: unknown; auth?: boolean } = {}): Promise<T> {
  const token = opts.auth === false ? null : sessionStorage.getItem('token')
  const isForm = opts.body instanceof FormData
  let res: Response
  try {
    res = await fetch((STUB_PATHS.test(path) ? STUB : API) + path, {
      method: opts.method ?? 'GET',
      headers: { ...(isForm ? {} : { 'Content-Type': 'application/json' }), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: opts.body === undefined ? undefined : isForm ? (opts.body as FormData) : JSON.stringify(opts.body),
    })
  } catch { throw new ApiError(0, 'Cannot reach the server. Check your connection and try again.') }
  if (res.status === 401 && opts.auth !== false) { signOut(); throw new ApiError(401, 'Your session expired. Please sign in again.') }
  let json: any = null
  try { json = await res.json() } catch { /* empty body */ }
  if (res.status === 403) throw new ApiError(403, 'You do not have access to this page.', 'FORBIDDEN')
  if (!res.ok) throw new ApiError(res.status, json?.error?.message || json?.message || `Request failed (${res.status}).`, json?.error?.code)
  return (json && 'data' in json ? json.data : json) as T
}
