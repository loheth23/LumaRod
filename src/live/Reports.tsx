import {useEffect,useState,type ReactNode} from 'react'
import {Link} from 'react-router-dom'
import {AlertCircle,LockKeyhole,MapPin,Camera,ChevronDown,Inbox} from 'lucide-react'
import {api,ApiError,categories,message,type Report} from './api'

export function date(value:string){
  return new Date(value).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'})+' IST'
}

export function Empty({title,children}:{title:string,children?:ReactNode}){
  return <div className="empty"><Inbox/><h3>{title}</h3>
    <p>{children || 'New reports will appear here as they arrive.'}</p>
    <Link to="/app/live">Open live map</Link></div>
}

export function Resource<T>({path,token,children}:{path:string,token:string,children:(data:T,reload:()=>void)=>ReactNode}){
  const [version,setVersion]=useState(0)
  const [result,setResult]=useState<{path:string,data?:T,error?:unknown}>()
  const reload=()=>setVersion(v=>v+1)
  useEffect(()=>{
    const controller=new AbortController()
    const timer=setTimeout(()=>{
      api<T>(path,token,undefined,'GET',controller.signal).then(data=>{
        if(!controller.signal.aborted)setResult({path,data})
      }).catch(error=>{if(!controller.signal.aborted)setResult({path,error})})
    },30)
    return ()=>{clearTimeout(timer);controller.abort()}
  },[path,version,token])
  if(result?.path!==path)return <div className="loading" role="status">Loading records…</div>
  if(result.data!==undefined)return children(result.data,reload)
  const denied=result.error instanceof ApiError && result.error.status===403
  return <div className="empty" role="alert">{denied?<LockKeyhole/>:<AlertCircle/>}
    <h3>{denied?'Authority access required':'Records unavailable'}</h3>
    <p>{denied?'Only authorized reviewers can open these records.':message(result.error)}</p>
    {denied?<Link to="/app/mine">View my reports</Link>:<button onClick={reload}>Retry</button>}</div>
}

export function Photo({report,token}:{report:Report,token:string}){
  const [url,setUrl]=useState('')
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  if(!report.has_image)return null
  return url?<div><img referrerPolicy="no-referrer" src={url} alt={'Road evidence for '+report.title}
    onError={()=>{setUrl('');setError('Photo unavailable. Request a new link.')}}/>
    <button onClick={()=>setUrl('')}>Close photo</button></div>:<div>
    <button disabled={busy} onClick={async()=>{
      setError('');setBusy(true)
      try {setUrl(await api<string>('reports/'+report.id+'/images',token))}
      catch(e){setError(e instanceof ApiError && e.status===404?'Photo restricted to the reporter and authorities.':message(e))}
      finally{setBusy(false)}
    }}><Camera/>{busy?'Requesting photo…':'View photo'}</button>
    {error && <p role="alert">{error}</p>}</div>
}

function Review({report,token,refresh}:{report:Report,token:string,refresh:()=>void}){
  const [busy,setBusy]=useState(false)
  const [note,setNote]=useState('')
  return <form className="lr-fields" onSubmit={async e=>{
    e.preventDefault()
    if(busy)return
    const data=new FormData(e.currentTarget)
    setBusy(true)
    try{
      await api('reports/'+report.id+'/review',token,data)
      setNote('Review saved.')
      refresh()
    }catch(err){setNote(message(err))}
    finally{setBusy(false)}
  }}>
    <label>Review action<select name="action"><option value="inspect">Record inspection note</option>
      {report.verification_status==='pending'?<><option value="verify">Verify report</option>
        <option value="reject">Reject report</option></>:<option value="resolve">Mark resolved</option>}
    </select></label>
    <label>Private inspection note<textarea name="note" maxLength={1000} required/></label>
    <button disabled={busy}>Save review</button><span role="status">{note}</span>
  </form>
}

export function Rows({rows,token,review,photos}:{rows:Report[],token:string,review?:()=>void,photos?:boolean}){
  return <div className="rows">{rows.map(r=><details key={r.id} open={photos || undefined}>
    <summary><span><strong>{r.title}</strong><small>{categories[r.category]} · {date(r.created_at)}</small></span>
      <span className={'severity '+r.severity}>{r.severity}</span>
      <span>{r.verification_status} · {r.resolution_status}</span><ChevronDown/></summary>
    <div className="detail">
      <p>{r.description}</p>
      <Link to={'/app/live?lat='+r.latitude+'&lng='+r.longitude}><MapPin/>{r.latitude.toFixed(5)}, {r.longitude.toFixed(5)}</Link>
      {photos && <small>Analysis unavailable</small>}
      <Photo report={r} token={token}/>
      {review && <Review report={r} token={token} refresh={review}/>}
    </div>
  </details>)}</div>
}
