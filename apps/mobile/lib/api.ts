import { getToken } from './auth'

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1'
const AUTH_URL = process.env.EXPO_PUBLIC_APP_URL ?? 'http://localhost:3000'

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await getToken()

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  if (!res.ok) {
    const data = await res.json().catch(() => ({ error: 'Unknown error' }))
    throw new ApiError(res.status, data.error ?? `HTTP ${res.status}`)
  }

  return res.json() as Promise<T>
}

// Auth
export async function signIn(email: string, password: string) {
  const res = await fetch(`${AUTH_URL}/api/auth/callback/credentials`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, redirect: false }),
  })

  if (!res.ok) throw new ApiError(res.status, 'Invalid credentials')

  const setCookie = res.headers.get('set-cookie') ?? ''
  const tokenMatch = setCookie.match(/next-auth\.session-token=([^;]+)/)
  const token = tokenMatch?.[1] ?? ''

  return { token }
}

// Loan products
export const getLoanProducts = () => request<any>('/loan-products')

// Applications
export const getApplications = (params?: string) =>
  request<any>(`/applications${params ? `?${params}` : ''}`)

export const getApplication = (id: string) => request<any>(`/applications/${id}`)

export const createApplication = (body: any) =>
  request<any>('/applications', { method: 'POST', body: JSON.stringify(body) })

export const submitApplication = (id: string) =>
  request<any>(`/applications/${id}/submit`, { method: 'POST' })

export const submitDecision = (id: string, body: any) =>
  request<any>(`/applications/${id}/decision`, {
    method: 'POST',
    body: JSON.stringify(body),
  })

// Loans
export const getLoans = (params?: string) =>
  request<any>(`/loans${params ? `?${params}` : ''}`)

export const getLoan = (id: string) => request<any>(`/loans/${id}`)

export const getLoanSchedule = (id: string) => request<any>(`/loans/${id}/schedule`)

// Payments
export const recordPayment = (body: any) =>
  request<any>('/payments', { method: 'POST', body: JSON.stringify(body) })

// Admin
export const getAdminDashboard = () => request<any>('/admin/dashboard')
