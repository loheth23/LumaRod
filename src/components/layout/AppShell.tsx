import {useEffect, useRef, useState, Suspense} from 'react'
import {Outlet, useLocation, useOutletContext} from 'react-router-dom'
import type {Session} from '@supabase/supabase-js'
import {AppHeader} from './AppHeader'
import {AppSidebar} from './AppSidebar'
import {Loading} from '../../auth/SessionGate'

export function AppShell(){
  const {session} = useOutletContext<{session:Session}>()
  const menu = useRef<HTMLDialogElement>(null)
  const {pathname} = useLocation()
  const [collapsed,collapse] = useState(false)
  useEffect(()=>{
    menu.current?.close()
    if(!location.hash)window.scrollTo(0,0)
  },[pathname])
  return <div className={'lr-console'+(collapsed?' narrow':'')}>
    <a className="skip" href="#main">Skip to content</a>
    <AppHeader open={()=>menu.current?.showModal()} toggle={()=>collapse(!collapsed)}/>
    <aside className="rail"><AppSidebar/></aside>
    <dialog ref={menu} aria-label="Navigation"><AppSidebar close={()=>menu.current?.close()}/></dialog>
    <main id="main" tabIndex={-1}>
      <Suspense fallback={<Loading/>}>
        <Outlet key={session.user.id} context={{session}}/>
      </Suspense>
    </main>
  </div>
}
