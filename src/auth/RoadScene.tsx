import {Link} from 'react-router-dom'

export function RoadScene() {
  return <section className="lr-scene">
    <Link to="/" className="lr-wordmark"><span className="mark" data-mark="stack" aria-hidden="true"/>
      LumaRoad <span>Intelligence</span></Link>
    <h2>Safer roads.<br/><em>Smarter nights.</em></h2>
    <svg aria-hidden="true" viewBox="0 0 720 560" preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id="blocks" width="144" height="104" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
          <path fill="#102939" stroke="#295064" d="M0 0H144V104H0Z"/>
          <path stroke="#1c4051" fill="none" d="M0 25H144M0 76H144M24 0V76M59 25V104M96 0V104M119 0V76M24 52H96"/>
          <path fill="#0a2030" d="M4 4h16v17H4zM63 30h29v17H63zM101 80h39v19h-39zM29 57h25v15H29z"/>
        </pattern>
        <pattern id="east" href="#blocks" patternTransform="rotate(28) scale(.82)"/>
        <path id="river" d="M475 -50C380 130 632 178 479 305S201 400 156 610"/>
        <path id="route" d="M-30 509L141 433Q158 426 166 406L207 300Q215 280 234 272L349 221Q366 214 382 221L522 292Q540 301 558 292L754 189"/>
        <filter id="halo" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <rect width="720" height="560" fill="url(#blocks)"/>
      <path d="M475 -50C380 130 632 178 479 305S201 400 156 610H750V-50Z" fill="url(#east)"/>
      <use href="#river" stroke="#275267" strokeWidth="42" fill="none"/>
      <use href="#river" stroke="#061929" strokeWidth="39" fill="none"/>
      <g fill="none" stroke="#467989" strokeWidth="3">
        <path d="M-20 236L230 125Q271 107 294 149L418 425L722 580M-20 393L362 222L472 98L750 242M13 0L224 470L416 572M620 0L553 140L345 559M0 550L741 174"/>
        <circle cx="363" cy="221" r="22"/>
      </g>
      <g fill="none" stroke="#3ef4d8">
        <use href="#route" strokeWidth="13" filter="url(#halo)" opacity=".7"/>
        <use href="#route" strokeWidth="4"/>
        <use href="#route" stroke="white" strokeWidth="3" strokeDasharray="20 1000" className="lr-flow"/>
      </g>
      {[[150,428],[362,218],[543,296],[657,240]].map(([x,y])=>
        <circle key={x} cx={x} cy={y} r="7" fill="#072035" stroke="#76ffea" strokeWidth="4"/>)}
      {[[207,300],[454,257],[592,159]].map(([x,y],i)=>
        <g key={x} transform={'translate('+x+' '+y+')'} fill={i===1?'#ff659a':'#ffb851'}>
          <circle r="26" opacity=".14"/><circle r="16" opacity=".25"/>
          <path d="M-9 7Q-12 7 -10 3L-2 -10Q0 -13 2 -10L10 3Q12 7 9 7Z"/>
          <path d="M0 -5v6m0 2v2" stroke="#08192a" strokeWidth="2.5"/>
        </g>)}
    </svg>
  </section>
}
