/// <reference types="vite/client" />
import { createClient } from '@supabase/supabase-js'

const env = import.meta.env
function configuredAuth() {
  try {
    return env.VITE_SUPABASE_URL && env.VITE_SUPABASE_PUBLISHABLE_KEY
  ? createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY).auth : null
  } catch { return null }
}
export const auth = configuredAuth()

export const categories = {
  lighting: 'Poor street lighting', streetlight: 'Streetlight outage',
  crossing: 'Dark pedestrian crossing', waterlogging: 'Waterlogging',
  flood: 'Flooded road', pothole: 'Pothole', surface: 'Damaged road surface',
  path: 'Obstructed footpath', other: 'Other visibility hazard'
}
export type Report = {
  id: string, category: keyof typeof categories, title: string, description: string,
  latitude: number, longitude: number, severity: string, verification_status: string,
  resolution_status: string, created_at:string, observed_at: string, has_image: boolean
}
export type Point = [number, number]
export function message(e: unknown) {
  return e instanceof Error ? e.message : 'Please retry.'
}
export class ApiError extends Error {
  status: number
  constructor(status:number,text:string){super(text);this.status=status}
}
export async function api<T>(path: string, token?: string, body?: FormData, method = body ? 'POST' : 'GET', signal?:AbortSignal): Promise<T> {
  const res = await fetch((env.VITE_API_BASE_URL || 'http://localhost:5000') + '/api/' + path, {
    method, body, headers: token ? { Authorization: 'Bearer ' + token } : {},
    signal: signal ? AbortSignal.any([signal,AbortSignal.timeout(40000)]) : AbortSignal.timeout(40000), cache: 'no-store'
  }).catch(() => { throw new Error('Cannot reach Flask. Check your connection and retry.') })
  const result = await res.json().catch(() => null)
  if (!res.ok || !result?.success) throw new ApiError(res.status,result?.error?.message || 'Service unavailable.')
  return result.data
}
