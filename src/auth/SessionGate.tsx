import { Suspense, useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation, useMatch } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { LoaderCircle } from 'lucide-react'
import { auth } from '../live/api'
import './auth.css'

const fragment = new URLSearchParams(location.hash.slice(1))
const recoveryLink = fragment.get('type') === 'recovery'
export const linkFailed = fragment.has('error') || new URLSearchParams(location.search).has('error')

export function Loading() {
  return <div className="lr-loading" role="status"><LoaderCircle className="lr-spin"/> Checking session…</div>
}

export function SessionGate() {
  const app = useMatch('/app/*')
  const {pathname} = useLocation()
  const [session, setSession] = useState<Session | null | undefined>(auth ? undefined : null)
  const [recovery, setRecovery] = useState(recoveryLink)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!auth) return
    const client = auth
    let revision = 0
    let timer: number
    const {data} = client.onAuthStateChange((event, next) => {
      const current = ++revision
      clearTimeout(timer)
      if (event === 'PASSWORD_RECOVERY') setRecovery(true)
      if (!next) {
        setRecovery(false)
        setSession(null)
        return
      }
      // Leave the Supabase callback before calling Auth again.
      setSession(previous => previous?.user.id === next.user.id ? previous : undefined)
      timer = window.setTimeout(async () => {
        try {
          const {data, error} = await client.getUser(next.access_token)
          if (current !== revision) return
          if (error && (!error.status || error.status >= 500)) throw error
          const user = data.user
          setSession(user?.email_confirmed_at && user.id === next.user.id ? {...next,user} : null)
        } catch {
          if (current === revision) setFailed(true)
        }
      }, 0)
    })
    return () => {
      revision++
      clearTimeout(timer)
      data.subscription.unsubscribe()
    }
  }, [])

  if (failed) return <div className="lr-loading">Could not verify your session.
    <button onClick={()=>location.reload()}>Retry</button></div>
  if (session === undefined) return <Loading/>
  if (app && !session) return <Navigate to="/login" replace/>
  if (session && recovery && pathname !== '/reset-password') return <Navigate to="/reset-password" replace/>
  if (session && !app && !recovery) return <Navigate to="/app" replace/>
  return <Suspense fallback={<Loading/>}>
    <Outlet context={{session, finishRecovery:()=>setRecovery(false)}}/>
  </Suspense>
}
