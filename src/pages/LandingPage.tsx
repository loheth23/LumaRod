import {Link} from 'react-router-dom'
import {RoadScene} from '../auth/RoadScene'
import {ArrowRight} from 'lucide-react'

export function LandingPage(){
  return <main className="lr-auth">
    <RoadScene/>
    <section className="lr-auth-panel">
      <div className="intro">
        <h1>Report a road hazard</h1>
        <p>Help pedestrians and two-wheeler riders spot dark crossings, damaged roads and flooding. Mark a location, add a photo and follow the review.</p>
        <Link className="lr-submit" to="/app">Open workspace <ArrowRight/></Link>
        <footer>New to LumaRoad? <Link to="/register">Create an account</Link></footer>
      </div>
    </section>
  </main>
}
