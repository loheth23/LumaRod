import { divIcon } from 'leaflet'
import { useEffect, useRef, useState } from 'react'
import { CircleMarker, Marker, MapContainer, Popup, TileLayer, useMapEvents } from 'react-leaflet'
import type { Session } from '@supabase/supabase-js'
import { AppShell } from '../components/layout/AppShell'
import { Account } from './Account'
import { ReportForm } from './ReportForm'
import { api, auth, categories, message, type Point, type Report } from './api'
import 'leaflet/dist/leaflet.css'
import './live.css'

const pin = divIcon({className:'lr-pin',iconSize:[32,32],iconAnchor:[16,32]})

function View({point,select,bounds}:{point:Point|null, select:(p:Point)=>void,bounds:(s:string)=>void}) {
  const map = useMapEvents({
    click: e=>select([e.latlng.lat,e.latlng.lng]),
    moveend: update
  })
  function update(){
    const b = map.getBounds()
    bounds([Math.max(-180,b.getWest()),b.getSouth(),Math.min(180,b.getEast()),b.getNorth()].join(','))
  }
  useEffect(()=>{
    const observer = new ResizeObserver(()=>map.invalidateSize())
    observer.observe(map.getContainer())
    update()
    return ()=>observer.disconnect()
  },[map])
  useEffect(()=>{if(point) map.setView(point,Math.max(map.getZoom(),15),{animate:false})},[map,point])
  return null
}

function Details({r}:{r:Report}){
  return <div><strong>{r.title}</strong><p>{categories[r.category]} · {r.severity}</p>
    <p>{r.description}</p><p>{r.verification_status} · {r.resolution_status}</p>
    <small>{new Date(r.observed_at).toLocaleString()}</small></div>
}

function Records({token,version,select}:{token:string,version:number,select:(p:Point)=>void}){
  const [rows,setRows] = useState<Report[]>([])
  const [counts,setCounts] = useState<Record<string,number>>()
  const [note,setNote] = useState('')
  const [page,setPage] = useState(0)
  const [image,setImage] = useState('')
  useEffect(()=>{
    let active=true
    setNote('Loading reports…')
    setRows([])
    setImage('')
    async function load(){
      const profile = await api<{role:string}>('profile',token)
      const result = profile.role==='authority'
        ? await api<{counts:Record<string,number>, reports:Report[]}>('dashboard/statistics?page='+page,token)
        : {counts:undefined,reports:await api<Report[]>('reports/my?page='+page,token)}
      if(active){
        setCounts(result.counts)
        setRows(result.reports)
        setNote(result.reports.length?'':'No reports on this page.')
      }
    }
    load().catch(e=>{if(active)setNote(message(e))})
    return ()=>{active=false}
  },[token,version,page])
  return <section className="lr-fields"><h2>{counts?'Authority dashboard':'My reports'}</h2>
    {counts && <div className="lr-tools">{Object.entries(counts).map(([k,v])=><span key={k}>{k} <strong>{v}</strong></span>)}</div>}
    <p role="status">{note}</p>
    {image && <div><img src={image} alt="Private road evidence"/><button onClick={()=>setImage('')}>Close photo</button></div>}
    {rows.map(r=><article key={r.id}><Details r={r}/>
      <button onClick={()=>select([r.latitude,r.longitude])}>Locate</button>
      {r.has_image && <button onClick={()=>api<string>('reports/'+r.id+'/images',token).then(setImage).catch(e=>setNote(message(e)))}>View photo</button>}
    </article>)}
    {page>0 && <button onClick={()=>setPage(page-1)}>Previous</button>}
    {rows.length===100 && <button onClick={()=>setPage(page+1)}>Next</button>}
  </section>
}

const filters = {
  category:Object.keys(categories),severity:['low','medium','high'],
  verification_status:['pending','verified'],resolution_status:['open','resolved']
}

export default function LivePage(){
  const [session,setSession] = useState<Session|null|undefined>(auth?undefined:null)
  const [recovery,setRecovery] = useState(false)
  const [point,select] = useState<Point|null>(null)
  const [bbox,bounds] = useState('')
  const [version,refresh] = useState(0)
  const [rows,setRows] = useState<Report[]>([])
  const [note,setNote] = useState('')
  const [gps,setGps] = useState('')
  const [tile,setTile] = useState(false)
  const [saved,setSaved] = useState<Report>()
  const [filter,setFilter] = useState<Record<string,string>>({})
  const [days,setDays] = useState(0)
  const [accuracy,setAccuracy] = useState<number>()
  const pending = useRef(0)
  function manual(p:Point|null) {
    pending.current++
    setGps('')
    setAccuracy(undefined)
    select(p)
  }
  function showMap(){
    document.querySelector('.leaflet-container')?.scrollIntoView({block:'center'})
  }
  function findLocation(){
    if(!navigator.geolocation) return setGps('Location unavailable. Use HTTPS or localhost, or tap the map.')
    const id=++pending.current
    setGps('Locating…')
    navigator.geolocation.getCurrentPosition(({coords})=>{
      if(id!==pending.current)return
      select([coords.latitude,coords.longitude])
      setAccuracy(coords.accuracy)
      setGps('')
      showMap()
    },err=>{
      if(id!==pending.current)return
      setGps((err.code===1?'Location permission denied.':err.code===3?'Location timed out.':'Location unavailable.')+' Tap the map to set the location.')
    },{enableHighAccuracy:true,timeout:10000})
  }
  function report(){
    const panel=document.getElementById('report')
    panel?.focus({preventScroll:true})
    panel?.scrollIntoView({block:'start'})
  }
  useEffect(()=>{if(location.hash==='#report')report()},[])
  const token = session?.access_token
  useEffect(()=>{
    const sub = auth?.onAuthStateChange((event,s)=>{
      if(event==='PASSWORD_RECOVERY') setRecovery(true)
      if(event==='SIGNED_OUT') { setSaved(undefined); manual(null) }
      setSession(s)
    })
    return ()=>sub?.data.subscription.unsubscribe()
  },[])
  useEffect(()=>{
    if(!bbox)return
    let active=true
    setNote('Loading reports…')
    setRows([])
    const timer=setTimeout(()=>api<Report[]>('map/hazards?bbox='+bbox).then(data=>{
      if(active){setRows(data);setNote(data.length===100?'Latest 100 in view. Zoom in for detail.':'')}
    }).catch(e=>{if(active)setNote(message(e))}),200)
    return ()=>{active=false;clearTimeout(timer)}
  },[bbox,version])
  const visible=rows.filter(r=>Object.entries(filter).every(([k,v])=>!v||r[k as keyof Report]===v)
    && (!days || Date.now()-Date.parse(r.observed_at)<days*86400000))
  function locate(p:Point){manual(p);document.querySelector('.lr-live')?.scrollIntoView()}
  return <AppShell selectedCorridorId="" onSelectCorridor={()=>{}}>
    <section className="lr-live">
      <div className="lr-tools"><h1>Live hazards</h1>
        <button onClick={()=>refresh(version+1)}>Refresh</button>
        <button className="lr-primary" onClick={report}>Report Hazard</button>
      </div>
      <div className="lr-live-grid">
        <div className="lr-fields">
          <div className="lr-tools">{Object.entries(filters).map(([k,values])=>
            <select key={k} aria-label={k} value={filter[k]||''} onChange={e=>setFilter({...filter,[k]:e.target.value})}>
              <option value="">{k.replace('_status','')}</option>
              {values.map(v=><option key={v} value={v}>{categories[v as keyof typeof categories]||v}</option>)}
            </select>)}
            <select aria-label="Recency" value={days} onChange={e=>setDays(+e.target.value)}>
              <option value="0">All dates</option><option value="1">24 hours</option><option value="7">7 days</option>
            </select>
          </div>
          <MapContainer center={[13.0827,80.2707]} zoom={13} minZoom={3} maxBounds={[[-85,-180],[85,180]]}>
            <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              eventHandlers={{tileerror:()=>setTile(true)}}/>
            <View point={point} select={manual} bounds={bounds}/>
            {visible.map(r=><CircleMarker key={r.id} center={[r.latitude,r.longitude]} radius={9}
              pathOptions={{color:'#fff',weight:2,fillOpacity:1,fillColor:'hsl('+Object.keys(categories).indexOf(r.category)*40+',80%,38%)'}}>
              <Popup><Details r={r}/></Popup>
            </CircleMarker>)}
            {point && <Marker position={point} icon={pin} draggable title="Drag to correct hazard location"
              eventHandlers={{dragend:e=>{
                const p=e.target.getLatLng()
                manual([p.lat,p.lng])
              }}}/>}
          </MapContainer>
          <span role="status">{tile && 'Some map tiles failed to load.'} {note || (visible.length?visible.length+' reports in view':'No matching reports in view.')}</span>
          {saved && <article><h3>Report submitted</h3><Details r={saved}/></article>}

        </div>
        <aside id="report" tabIndex={-1} className="lr-fields">
          <h2>Report a hazard</h2>
          {!auth ? <p>Local preview only. Cloud submission requires Flask and Supabase configuration and sign-in.</p>
            : !token || recovery ? <p>Preview locally. Sign in below to submit.</p> : null}
          <button onClick={findLocation}>Use My Current Location</button>
          <button onClick={showMap}>Select on map</button>
          <div aria-live="polite">
            {gps && <p>{gps}</p>}
            <p>Tap the map or drag the pink pin to correct the location.</p>
            <div>Latitude {point?.[0].toFixed(6) ?? '—'} · Longitude {point?.[1].toFixed(6) ?? '—'}</div>
            GPS accuracy {accuracy!==undefined?'±'+Math.ceil(accuracy)+' m':point?'unavailable (manual)':'—'}
          </div>
          <ReportForm token={recovery?undefined:token} point={point} saved={r=>{
                setSaved(r);setFilter({});setDays(0);refresh(v=>v+1);locate([r.latitude,r.longitude])
              }}/>
          {session===undefined?'Checking session…':<>
            <h2>Account</h2><Account key={session?.user.id} token={token} recovery={recovery} done={()=>setRecovery(false)}/>
          </>}
        </aside>
        {token && <Records key={session?.user.id} token={token} version={version} select={locate}/>}
      </div>
    </section>
  </AppShell>
}
