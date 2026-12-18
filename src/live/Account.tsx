import { useState } from 'react'
import { message, api } from './api'

export function Account({token}: {token:string}) {
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  return <form className="lr-fields" onSubmit={async e => {
    e.preventDefault()
    setBusy(true)
    try {
      await api('profile', token, new FormData(e.currentTarget), 'PATCH')
      setNote('Profile saved.')
    } catch (err) { setNote(message(err)) }
    finally { setBusy(false) }
  }}>
    <label>Display name<input name="display_name" maxLength={80} required /></label>
    <button disabled={busy}>{busy ? 'Saving...' : 'Save name'}</button>
    <span role="status">{note}</span>
  </form>
}
