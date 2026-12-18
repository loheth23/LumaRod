import { Camera, ImagePlus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api, categories, message, type Point, type Report } from './api'

export function ReportForm({token,point,saved}:{token?:string,point:Point|null,saved:(r:Report)=>void}) {
  const [photo,setPhoto] = useState<File>()
  const [url,setUrl] = useState('')
  const [draft,setDraft] = useState<FormData>()
  const [busy,setBusy] = useState(false)
  const [note,setNote] = useState('')
  useEffect(()=>{
    if(!photo) { setUrl(''); return }
    const src = URL.createObjectURL(photo)
    setUrl(src)
    return ()=>URL.revokeObjectURL(src)
  },[photo])
  useEffect(()=>setDraft(undefined),[point])
  function choose(file?: File) {
    setNote('')
    if(!file) return setPhoto(undefined)
    if(!file.size || file.size>10485760 || !['image/jpeg','image/webp','image/png'].includes(file.type)){
      setPhoto(undefined)
      return setNote('Choose a JPEG, PNG or WebP up to 10 MB.')
    }
    setPhoto(file)
  }
  return <form className="lr-fields" onSubmit={async e=>{
    e.preventDefault()
    if(busy) return
    const form = e.currentTarget
    if(!draft){
      if(!point) return setNote('Select a location on the map first.')
      const data = new FormData(form)
      if(!String(data.get('title')).trim() || !String(data.get('description')).trim()) return setNote('Enter a title and description.')
      data.set('latitude',String(point[0]))
      data.set('longitude',String(point[1]))
      data.set('request_id',crypto.randomUUID())
      if(photo) data.set('photo',photo)
      setNote('')
      setDraft(data)
      return
    }
    if(!token) return
    setBusy(true)
    try {
      const report = await api<Report>('reports', token, draft)
      form.reset()
      choose()
      setDraft(undefined)
      saved(report)
    } catch(err){ setNote('Submission unconfirmed. '+message(err)+' Retry or edit your report.') }
    finally {setBusy(false)}
  }}>
    <div className="lr-fields" hidden={!!draft}>
      <label className="lr-drop" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();choose(e.dataTransfer.files[0])}}>
        <ImagePlus/>{photo ? 'Replace photo' : 'Upload photo from gallery'}
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{if(e.target.files?.[0]) choose(e.target.files[0]);e.target.value=''}}/>
      </label>
      <label className="lr-drop"><Camera/>Take photo with camera<input type="file" capture="environment" accept="image/*" onChange={e=>{if(e.target.files?.[0]) choose(e.target.files[0]);e.target.value=''}}/></label>
      {photo && <button type="button" onClick={()=>choose()}>Remove photo</button>}
      <small>JPEG, PNG or WebP up to 10 MB</small>
      <span role="alert">{!draft && note}</span>
      {url && <img alt="Photo preview" src={url} onError={()=>{setDraft(undefined);choose();setNote('Cannot read this photo.')}}/>}
      <label>Category<select name="category">{Object.entries(categories).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label>
      <label>Severity<select name="severity" defaultValue="medium"><option>low</option><option>medium</option><option>high</option></select></label>
      <label>Title<input name="title" maxLength={120} required /></label>
      <label>Description<textarea name="description" maxLength={2000} rows={3} required /></label>
      <p>Text and location are public. Avoid personal details, faces and number plates. Never enter floodwater for a photo.</p>

    </div>
    {draft && <div><h3>{String(draft.get('title'))}</h3>
      <p>{categories[String(draft.get('category')) as keyof typeof categories]} · {String(draft.get('severity'))}</p>
      <p>{String(draft.get('description'))}</p>
      <p>Confirm location {point?.join(', ')}</p>
      <button type="button" disabled={busy} onClick={()=>setDraft(undefined)}>Edit</button>
    </div>}
    {draft && url && <img alt="Photo preview" src={url} onError={()=>{setDraft(undefined);choose();setNote('Cannot read this photo.')}}/>}

    <button className="lr-primary" disabled={busy || (!!draft && !token)}>{busy?'Submitting…':draft?'Submit report':'Preview report'}</button>
    <span role="status">{draft && note}</span>
  </form>
}
