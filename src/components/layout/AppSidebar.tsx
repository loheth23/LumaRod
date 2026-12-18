import {useState} from 'react'
import {NavLink} from 'react-router-dom'
import {LayoutDashboard,Map,Layers,Images,Lightbulb,Waves,ChartNoAxesCombined,ClipboardCheck,History,NotebookText,LogOut,X} from 'lucide-react'
import {auth} from '../../live/api'

const groups = [
  ['Workspace', [['','Command overview',LayoutDashboard],['live','Live hazards',Map],['mine','My reports',NotebookText]]],
  ['Explore', [['corridor','Hazard areas',Layers],['hazards','Report photos',Images],['lighting','Lighting',Lightbulb],['flood','Flood reports',Waves],['signals','Reporting activity',ChartNoAxesCombined]]],
  ['Authority', [['dispatch','Dispatch ops',ClipboardCheck],['reports','Audit reports',History]]]
] as const

export function AppSidebar({close}:{close?:()=>void}){
  const [error,setError]=useState(false)
  return <nav aria-label="LumaRoad modules">
    {close && <button onClick={close}><X/>Close menu</button>}
    {groups.map(([name,items])=><section key={name}>
      <small>{name}</small>
      {items.map(([path,label,Icon])=><NavLink end key={path} onClick={close}
        to={path?'/app/'+path:'/app'} aria-label={label} title={label}>
        <Icon/><span>{label}</span>
      </NavLink>)}
    </section>)}
    <button aria-label="Sign out" title="Sign out" onClick={async()=>{
      try {setError(!!(await auth!.signOut({scope:'local'})).error)}
      catch {setError(true)}
    }}><LogOut/><span>Sign out</span></button>
    {error && <p role="alert">Sign out failed. Retry.</p>}
  </nav>
}
