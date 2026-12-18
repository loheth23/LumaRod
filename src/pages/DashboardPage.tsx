import {useState} from 'react'
import {Link,useOutletContext} from 'react-router-dom'
import type {Session} from '@supabase/supabase-js'
import {Layers,CheckCircle2,Clock3,ClipboardList,ArrowUpRight} from 'lucide-react'
import {categories,type Report} from '../live/api'
import {Resource,Rows,Empty,date} from '../live/Reports'
import {Account} from '../live/Account'

const pages={
  overview:['Command overview','Community reports across all areas. Rejected reports are excluded.'],
  corridor:['Hazard areas','Up to 50 grid cells of 0.01° by 0.01°, ranked by open reports. Select an area to inspect it.'],
  signals:['Reporting activity','Report volume on the last 30 active days, in Indian Standard Time.'],
  lighting:['Lighting','Poor visibility, streetlight outages and dark crossings.','No lighting reports yet'],
  flood:['Flood reports','Reported waterlogging and flooded roads.','No flood reports yet'],
  hazards:['Report photos','Private evidence available to your account. Open a photo to request a temporary link.','No images available'],
  mine:['My reports','Your submissions and their current review status.','No reports yet'],
  dispatch:['Dispatch ops','Review pending observations and resolve verified hazards.','No pending reviews'],
  reports:['Audit reports','Recorded actions and private inspection notes.','No activity recorded yet']
}
type Page=keyof typeof pages
type Area={x:number,y:number,total:number,unresolved:number,lighting:number,flooding:number}
type Overview={total:number,pending:number,verified:number,resolved:number,
  categories:Partial<Record<Report['category'],number>>|null,daily:{day:string,total:number}[]|null,
  recent:Report[]|null,areas:Area[]|null}
type Audit={id:string,action_type:string,target_entity:string,target_id:string,created_at:string,inspection_note?:string}

function Bars({items}:{items:[string,number][]}){
  const max=Math.max(...items.map(([,n])=>n))
  return <div className="bars">{items.map(([key,n])=><div key={key}>
    <span>{key}</span><meter value={n} max={max} aria-label={key}/><strong>{n}</strong>
  </div>)}</div>
}

function Analytics({data,mode,token}:{data:Overview,mode:Page,token:string}){
  const [cell,select]=useState<Area>()
  const activity=data.daily?.map(({day,total}):[string,number]=>[day,total]) || []
  const areas=data.areas || []
  const hotspots=areas.filter(a=>a.unresolved>=2)
  const distribution=Object.entries(data.categories||{}).map(([k,n]):[string,number]=>[categories[k as Report['category']],n])
  if(mode==='signals')return activity.length?<section className="panel"><h2>Daily reports</h2><Bars items={activity}/></section>:<Empty title="No activity recorded yet"/>
  if(mode==='corridor')return areas.length?<div className="columns">
    <section className="panel"><h2>Area centres</h2>{areas.map(a=>
      <button className="cell" key={a.x+','+a.y} aria-pressed={a===cell} onClick={()=>select(a)}>
        <span>{((a.y+.5)/100).toFixed(3)}, {((a.x+.5)/100).toFixed(3)}
        <small>{a.lighting} lighting · {a.flooding} water related</small></span>
        {a.unresolved} open / {a.total}</button>)}</section>
    {cell?<Feed key={cell.x+','+cell.y} path={'reports/feed/area?x='+cell.x+'&y='+cell.y} token={token} mode="corridor"/>:
      <section className="panel"><h2>Select an area</h2><p>Open individual reports to see the exact location on the map.</p></section>}
  </div>:<Empty title="No reported areas yet"/>
  return <>
    <div className="metrics">{([['Total reports',data.total,Layers],['Pending',data.pending,Clock3],['Verified',data.verified,CheckCircle2],['Resolved',data.resolved,ClipboardList]] as const)
      .map(([label,value,Icon])=><section key={label}><Icon/><span>{label}</span><strong>{value}</strong></section>)}</div>
    {!data.total?<Empty title="No reports yet">Mark a road hazard to start building the community map.</Empty>:
    <div className="columns">
      <div className="lr-fields">
        <section className="panel"><h2>Recent reports</h2><Rows rows={data.recent||[]} token={token}/></section>
        <section className="panel"><h2>Recurring hazards</h2>
          {hotspots.length?hotspots.slice(0,5).map(a=><p key={a.x+','+a.y}>{a.unresolved} open near {((a.y+.5)/100).toFixed(3)}, {((a.x+.5)/100).toFixed(3)}</p>):
            <p>No grid cell has two or more open reports.</p>}
          <Link to="/app/corridor">Explore areas <ArrowUpRight/></Link></section>
      </div>
      <div className="lr-fields">
        <section className="panel"><h2>By category</h2><Bars items={distribution}/></section>
        <section className="panel"><h2>Recent activity</h2><Bars items={activity.slice(0,7)}/>
          <Link to="/app/signals">View reporting activity <ArrowUpRight/></Link></section>
      </div>
    </div>}
  </>
}

function Feed({mode,path,token}:{mode:Page,path:string,token:string}){
  const [page,setPage]=useState(0)
  const [saved,setSaved]=useState('')
  return <section className="panel">
    {saved && <p role="status">{saved}</p>}
    <Resource<Report[]|Audit[]> path={path+(path.includes('?')?'&':'?')+'page='+page} token={token}>
      {(rows,reload)=><>
        {!rows.length?<Empty title={page?'End of results':pages[mode][2] || 'No reports yet'}>
          {page?'Return to the previous page.':mode==='dispatch'?'All open reports will appear here for review.':'Matching records will appear here when available.'}
        </Empty>:mode==='reports'?<div className="events">{(rows as Audit[]).map(event=>
          <article key={event.id}><strong>{event.action_type}</strong> · {date(event.created_at)}
            <small>{event.target_entity} / {event.target_id}</small><p>{event.inspection_note}</p></article>)}</div>:
          <Rows rows={rows as Report[]} token={token} photos={mode==='hazards'}
            review={mode==='dispatch'?()=>{setSaved('Review saved.');reload()}:undefined}/>}
        {(page>0||rows.length===100)&&<div className="lr-tools">
          <button disabled={!page} onClick={()=>setPage(page-1)}>Previous</button>
          Page {page+1}<button disabled={rows.length<100} onClick={()=>setPage(page+1)}>Next</button>
        </div>}
      </>}
    </Resource>
  </section>
}

export function DashboardPage({moduleId}:{moduleId:Page}){
  const {session}=useOutletContext<{session:Session}>()
  const token=session.access_token
  const [title,description]=pages[moduleId]
  const path=moduleId==='mine'?'reports/my':moduleId==='reports'?'audit':'reports/feed/'+moduleId
  return <div className="workspace" key={moduleId}>
    <div><h1>{title}</h1><p>{description}</p></div>
    {['overview','signals','corridor'].includes(moduleId)?
      <Resource<Overview> path="dashboard/overview" token={token}>{data=><Analytics data={data} token={token} mode={moduleId}/>}</Resource>:
      <Feed mode={moduleId} path={path} token={token}/>}
    {moduleId==='mine' && <details className="panel"><summary>Profile settings</summary><Account token={token}/></details>}
  </div>
}
