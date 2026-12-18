import { useState } from 'react'
import { auth, message, api } from './api'

export function Account({token, recovery, done}: {token?:string, recovery:boolean, done:()=>void}) {
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [mode, setMode] = useState('Sign in')
  if (!auth) return <p>Configure Supabase in the frontend .env file to sign in.</p>
  const action = recovery ? 'Update password' : token ? 'Save name' : mode
  return <form className="lr-fields" onSubmit={async e => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const email = String(data.get('email'))
    const password = String(data.get('password'))
    const url = location.origin + '/app/live'
    setBusy(true)
    setNote('')
    try {
      if (action === 'Save name') {
        await api('profile', token, data, 'PATCH')
        setNote('Profile saved.')
      } else {
        const result = recovery ? await auth!.updateUser({password})
          : mode === 'Register' ? await auth!.signUp({email,password,options:{emailRedirectTo:url}})
          : mode === 'Reset password' ? await auth!.resetPasswordForEmail(email,{redirectTo:url})
          : await auth!.signInWithPassword({email,password})
        if (result.error) throw result.error
        setNote(recovery ? 'Password updated.' : mode === 'Sign in' ? '' : 'Check your email for next steps.')
        done()
      }
    } catch (err) { setNote(message(err)) }
    finally { setBusy(false) }
  }}>
    {!token && !recovery && <>
      <select aria-label="Account action" value={mode} onChange={e=>setMode(e.target.value)}>
        <option>Sign in</option><option>Register</option><option>Reset password</option>
      </select>
      <label>Email<input type="email" name="email" required /></label>
    </>}
    {token && !recovery ? <label>Display name<input name="display_name" maxLength={80} required /></label>
      : (mode !== 'Reset password' || recovery) && <label>Password<input type="password" name="password" minLength={8} required /></label>}
    <button disabled={busy}>{busy ? 'Working…' : action}</button>
    {token && <button type="button" onClick={async ()=>{
      const {error} = await auth!.signOut({scope:'local'})
      if(error) setNote(error.message)
      else done()
    }}>Sign out</button>}
    <span role="status">{note}</span>
  </form>
}
