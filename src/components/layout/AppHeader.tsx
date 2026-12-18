import {Link, useNavigate} from 'react-router-dom'
import {Menu,PanelLeft,Plus} from 'lucide-react'

export function AppHeader({open,toggle}:{open:()=>void,toggle:()=>void}){
  const navigate=useNavigate()
  return <header>
    <button className="mobile" aria-label="Open navigation" onClick={open}><Menu/></button>
    <button className="desktop" aria-label="Toggle sidebar" onClick={toggle}><PanelLeft/></button>
    <Link to="/app" className="brand"><span className="mark" data-mark="stack"/>LumaRoad <span>Intelligence</span></Link>
    <button className="lr-primary" onClick={()=>{
      navigate('/app/live#report')
      document.getElementById('report')?.scrollIntoView({block:'start'})
    }}><Plus/>Report Hazard</button>
  </header>
}
