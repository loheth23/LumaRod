import {useState, type FormEvent} from 'react'
import {Link, useOutletContext} from 'react-router-dom'
import {ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, UserRound} from 'lucide-react'
import type {Session} from '@supabase/supabase-js'
import {auth, message} from '../live/api'
import {linkFailed} from './SessionGate'
import {RoadScene} from './RoadScene'

const origin = import.meta.env.PROD ? 'https://luma-rod.vercel.app' : location.origin
const emailRedirectTo = origin + '/auth/callback'
const copy = {
  login: ['Welcome back','Sign in to LumaRoad Intelligence.','Sign in'],
  register: ['Create your account','Join LumaRoad Intelligence.','Create account'],
  'forgot-password': ['Forgot password?', 'Enter your email to receive a password reset link.', 'Send reset link'],
  'reset-password': ['Set a new password', 'Choose a password with at least 8 characters.', 'Update password'],
  'auth/callback': ['Verification incomplete','This link is invalid or has expired.','']
}

function Password({confirm=false, login=false}) {
  const [show, toggle] = useState(false)
  const id = confirm ? 'confirm' : 'password'
  return <div>
    <div className="lr-auth-row"><label htmlFor={id}>{confirm?'Confirm password':'Password'}</label>
      {login && <Link to="/forgot-password">Forgot password?</Link>}</div>
    <div className="lr-input"><LockKeyhole/>
      <input id={id} name={id} type={show?'text':'password'} required minLength={login?1:8}
        autoComplete={login?'current-password':'new-password'}
        placeholder={confirm?'Re-enter your password':login?'Enter your password':'At least 8 characters'}/>
      <button type="button" aria-label={(show?'Hide ':'Show ')+(confirm?'confirmed password':'password')}
        onClick={()=>toggle(!show)}>{show?<EyeOff/>:<Eye/>}</button>
    </div>
  </div>
}

export function AuthPage({mode}:{mode:keyof typeof copy}) {
  const {session,finishRecovery} = useOutletContext<{session:Session|null,finishRecovery:()=>void}>()
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [notice,setNotice] = useState('')
  const [verify,setVerify] = useState('')
  const login = mode==='login', register = mode==='register', reset = mode==='reset-password'
  const forgot = mode==='forgot-password'
  const invalid = mode==='auth/callback' || (reset && (!session || linkFailed))
  const [heading,detail,action] = copy[invalid?'auth/callback':mode]

  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!auth || busy) return
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email')).trim()
    const password = String(form.get('password'))
    const name = String(form.get('name')).trim()
    setError('')
    setNotice('')
    if (register && !name) return setError('Enter your full name.')
    if ((register || reset) && !verify && password!==form.get('confirm')) return setError('Passwords do not match.')
    setBusy(true)
    try {
      if (verify) {
        const {error} = await auth.resend({type:'signup',email:verify,options:{emailRedirectTo}})
        if (error) throw error
        setNotice('Verification email sent. Check your inbox and spam folder.')
      } else if (forgot) {
        const {error} = await auth.resetPasswordForEmail(email,{redirectTo:origin+'/reset-password'})
        if (error) throw error
        setNotice('If this email has an account, a reset link is on its way.')
      } else if (reset) {
        const {error} = await auth.updateUser({password})
        if (error) throw error
        finishRecovery()
      } else if (register) {
        const {error} = await auth.signUp({email,password,options:{emailRedirectTo,data:{full_name:name}}})
        if (error) throw error
        setVerify(email)
      } else {
        const {error} = await auth.signInWithPassword({email,password})
        if (error?.code==='email_not_confirmed') setVerify(email)
        else if (error) throw error
      }
    } catch (e) { setError(message(e)) }
    finally { setBusy(false) }
  }

  return <main className="lr-auth">
    <RoadScene/>
    <section className="lr-auth-panel">
      <form onSubmit={submit} aria-busy={busy}>
        <h1>{verify?'Check your email':heading}</h1>
        <p>{verify?'Open the verification link sent to '+verify+' to finish signing up.':detail}</p>
        {!invalid && <>
          {!verify && <>
            {register && <label>Full name<span className="lr-input"><UserRound/>
              <input name="name" autoComplete="name" maxLength={80} required placeholder="Your full name"/></span></label>}
            {!reset && <label>Email address<span className="lr-input"><Mail/>
              <input name="email" type="email" autoComplete="email" required placeholder="you@example.com"/></span></label>}
            {!forgot && <Password login={login}/>}
            {(register || reset) && <Password confirm/>}
          </>}
          {(!auth || error) && <div role="alert">{auth?error:'Authentication is unavailable. Check the Supabase configuration.'}</div>}
          {notice && <div role="status">{notice}</div>}
          <button className="lr-submit" disabled={busy || !auth}>
            {busy?<LoaderCircle className="lr-spin"/>:<>{verify?'Resend verification email':action}<ArrowRight/></>}
          </button>
        </>}
        <footer>{login && !verify?<>New to LumaRoad? <Link to="/register">Create an account</Link></>:
          reset && invalid?<Link to="/forgot-password">Request another link</Link>:
          <Link to="/login">Back to sign in</Link>}</footer>
      </form>
    </section>
  </main>
}
