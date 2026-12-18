import { divIcon } from 'leaflet'
import { useEffect, useRef, useState } from 'react'
import { CircleMarker, Marker, MapContainer, Popup, TileLayer, useMapEvents } from 'react-leaflet'
import type { Session } from '@supabase/supabase-js'
import {Photo, Rows} from './Reports'
import { useOutletContext } from 'react-router-dom'
import {useSearchParams} from 'react-router-dom'
import { ReportForm } from './ReportForm'
import { api, categories, message, type Point, type Report } from './api'
import 'leaflet/dist/leaflet.css'
import './live.css'

const pin = divIcon({className:'lr-pin',iconSize:[32,32],iconAnchor:[16,32]})

function View({point,select,bounds}:{point:Point|null, select:(p:Point)=>void,bounds:(s:string)=>void}) {
  const map = useMapEvents({
    click: e=>select([e.latlng.lat,e.latlng.lng]),
    keydown: e=>{if(e.originalEvent.key==="Enter")select([map.getCenter().lat,map.getCenter().lng])},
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

const filters = {
  category:Object.keys(categories),severity:['low','medium','high'],
  verification_status:['pending','verified'],resolution_status:['open','resolved']
}

export default function LivePage(){
  const {session} = useOutletContext<{session:Session}>()
  const [params]=useSearchParams()
  const lat=Number(params.get('lat')), lng=Number(params.get('lng'))
  const centred=params.has('lat') && params.has('lng') && Math.abs(lat)<=85 && Math.abs(lng)<=180
  const [point,select] = useState<Point|null>(null)
  const [bbox,bounds] = useState('')
  const [version,refresh] = useState(0)
  const [rows,setRows] = useState<Report[]>([])
  const [note,setNote] = useState('Loading reports...')
  const [gps,setGps] = useState('')
  const [failed,setFailed]=useState(false)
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
  useEffect(()=>{
    if(!saved)return
    const timer=setTimeout(()=>setSaved(undefined),8000)
    return ()=>clearTimeout(timer)
  },[saved])
  const token = session.access_token
  useEffect(()=>{
    if(!bbox)return
    const controller=new AbortController()
    const query=new URLSearchParams({bbox})
    for(const [key,value] of Object.entries(filter))if(value)query.set(key,value)
    if(days)query.set('days',String(days))
    setFailed(false)
    let active=true
    setNote('Loading reports…')
    setRows([])
    const timer=setTimeout(()=>api<Report[]>('map/hazards?'+query,undefined,undefined,'GET',controller.signal).then(data=>{
      if(active){setRows(data);setNote(data.length===100?'Latest 100 in view. Zoom in for detail.':'')}
    }).catch(e=>{if(active){setFailed(true);setNote(message(e))}}),200)
    return ()=>{active=false;controller.abort();clearTimeout(timer)}
  },[bbox,version,days,filter])
  function locate(){
    manual(null)
    showMap()
  }
  return (
    <div className="lr-live">
      <div className="lr-tools"><h1>Live hazards</h1>
        <button onClick={()=>refresh(version+1)}>Refresh</button>

      </div>
      <p>Community reports in this map view. Select a marker to see details.</p>
      <div className="lr-live-grid">
        <div className="map-column">
          <div className="lr-fields map-stack">
          <div className="lr-tools">{Object.entries(filters).map(([k,values])=>
            <select key={k} aria-label={k} value={filter[k]||''} onChange={e=>setFilter({...filter,[k]:e.target.value})}>
              <option value="">{{category:'All categories',severity:'All severities',verification_status:'Verification',resolution_status:'Resolution'}[k]}</option>
              {values.map(v=><option key={v} value={v}>{categories[v as keyof typeof categories]||v}</option>)}
            </select>)}
            <select aria-label="Recency" value={days} onChange={e=>setDays(+e.target.value)}>
              <option value="0">All dates</option><option value="1">24 hours</option><option value="7">7 days</option>
            </select>
          </div>
          <MapContainer center={centred?[lat,lng]:[13.0827,80.2707]} zoom={centred?16:13} minZoom={3} maxBounds={[[-85,-180],[85,180]]}>
            <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              eventHandlers={{tileerror:()=>setTile(true)}}/>
            <View point={point} select={manual} bounds={bounds}/>
            {rows.map(r=><CircleMarker key={r.id} center={[r.latitude,r.longitude]} radius={9}
              pathOptions={{color:'#fff',weight:2,fillOpacity:1,fillColor:r.severity==='high'?'#dc3747':r.severity==='medium'?'#d58d14':'#008779'}}>
              <Popup><Details r={r}/><Photo report={r} token={token}/></Popup>
            </CircleMarker>)}
            {point && <Marker position={point} icon={pin} draggable title="Drag to correct hazard location"
              eventHandlers={{dragend:e=>{
                const p=e.target.getLatLng()
                manual([p.lat,p.lng])
              }}}/>}
          </MapContainer>
          <div className="legend"><span>Low</span><span>Medium</span><span>High</span></div>
          <span className="map-hint" role={failed?"alert":"status"}>{tile && 'Some map tiles failed to load.'} {note || (rows.length?rows.length+' reports in view':'No matching reports in view.')}</span>
          {failed && <button onClick={()=>refresh(v=>v+1)}>Retry</button>}
          {point && <button onClick={report}>Continue with this location</button>}
          </div>
          {rows.length>0 && <div className="map-results"><Rows rows={rows} token={token}/></div>}
          {saved && <article role="status" className="toast"><button onClick={()=>setSaved(undefined)}>Dismiss</button><h3>Report submitted</h3><Details r={saved}/></article>}

        </div>
        <aside id="report" tabIndex={-1} className="lr-fields">
          <h2>Report a hazard</h2>
          <button onClick={findLocation}>Use My Current Location</button>
          <button onClick={showMap}>Select on map</button>
          <p>Tap the map, drag the teal pin or press Enter on the map to use its centre.</p>
          <div aria-live="polite">
            {gps && <p>{gps}</p>}

            <div>Latitude {point?.[0].toFixed(6) ?? '—'} · Longitude {point?.[1].toFixed(6) ?? '—'}</div>
            GPS accuracy {accuracy!==undefined?'±'+Math.ceil(accuracy)+' m':point?'unavailable (manual)':'—'}
          </div>
          <ReportForm token={token} point={point} saved={r=>{
                setSaved(r);setFilter({});setDays(0);refresh(v=>v+1);locate()
              }}/>

        </aside>
      </div>
    </div>
  )
}
