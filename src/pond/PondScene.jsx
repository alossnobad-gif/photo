import React,{useId} from 'react';
import pondLight from './pond-light.webp';

function Reed({x,y,angle=0,scale=1,shade='#8f8755'}) {
  return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
    <path d="M0 3Q-6-30-11-111M2 3Q20-36 18-137M2 2Q37-30 38-91M1 3Q-19-34-30-79" stroke={shade} strokeWidth="2" fill="none"/>
    <path d="M-3-34Q-13-61-39-66Q-20-48-3-34M11-32Q23-63 48-64Q31-56 11-32M13-53Q5-79-2-86Q1-67 13-53M23-29Q45-64 57-48Q45-48 23-29" fill={shade}/>
    <path d="M-11-111q-11-11-3-23q11 12 3 23M18-136q-10-21 1-34q11 21-1 34M38-91q-6-10 3-21q5 14-3 21" fill="#735436"/>
  </g>;
}

function Kingfisher() {
  return <g transform="scale(1.3)">
    <path d="M-1 11l21 12-14-1-8-8z" fill="#123d57"/>
    <path d="M-14 0q12-10 26 4q5 13-10 18q-11-2-17-10z" fill="#bb6035"/>
    <path d="M-9-4q17-1 22 12q3 13-14 9q8-10-8-21z" fill="#137e89"/>
    <path d="M-17 1q-7-9 3-18q15-8 23 7q1 9-9 12z" fill="#1a7189"/>
    <path d="M-13-14q12-7 18 5M-6 2l10 2 5 5M-6 6l12 5" fill="none" stroke="#76c4c3" strokeWidth="2"/>
    <path d="M-14 2q-1 7 8 8l6-5-7-2z" fill="#f0e6c8"/>
    <path d="M-17-6l-27 8 28-1z" fill="#14252a"/>
    <circle cx="-12" cy="-7" r="2.3" fill="#141d20"/><circle cx="-12.6" cy="-7.5" r=".65" fill="#eee6bf"/>
    <path d="M0 19l-2 6m8-7l-1 6" stroke="#ad6943" strokeWidth="1.4" fill="none"/>
  </g>;
}
function Fish({i}) {
  const places=[[220,359],[633,388],[419,336],[804,343],[710,435],[365,414],[565,359],[495,455]];
  const [x,y]=places[i];
  return <g transform={`translate(${x} ${y}) scale(${i%2?-.85:1} .9)`} opacity={.58+(i%3)*.12}>
    <g className="pond-swimmer" style={{animationDelay:`-${i*1.7}s`}}>
      <path d="M-14 0l-15-10 3 10-4 10zM-18 0Q-1-16 18 0Q3 14-18 0" fill="#979976"/>
      <path d="M-16-1Q-4-6 12-2M-7 3Q1 6 6 2" stroke="#c0bd8b" fill="none" opacity=".7"/>
      <circle cx="12" cy="-1" r="1.4" fill="#24443a"/>
    </g>
  </g>;
}
export default function PondScene({life,paused}) {
  const uid=useId().replace(/[^a-zA-Z0-9_-]/g,''); const id=n=>uid+n; const fill=n=>`url(#${id(n)})`;
  const {pond,reeds,visibleBird,fishCount,dive,flight,band}=life;
  const palette=[['#bfcbaf','#e8d9a3','#286766','#172e27'],['#cfceb1','#e0cf91','#306f67','#153c36'],['#b3a094','#dbb681','#3b6868','#1e3834'],['#354d52','#798886','#174953','#101d26']][band];
  return <svg className={paused?'pond-scene pond-paused':'pond-scene'} viewBox="0 0 960 510" preserveAspectRatio="xMidYMid slice" role="img" aria-label={pond?'池塘生态示意图':'尚未形成湿地的栖息地'}>
    <defs>
      <linearGradient id={id('sky')} x2="0%" y2="100%" gradientUnits="objectBoundingBox"><stop stopColor={palette[0]}/><stop offset="1" stopColor={palette[1]}/></linearGradient>
      <linearGradient id={id('water')} x2="0%" y2="100%"><stop stopColor={palette[2]}/><stop offset=".81" stopColor={palette[3]}/></linearGradient>
      <linearGradient id={id('earth')} x2="0%" y2="100%"><stop stopColor="#7f8256"/><stop offset="1" stopColor="#25392f"/></linearGradient>
      <radialGradient id={id('light')}><stop stopColor="#fff4bd" stopOpacity=".92"/><stop offset="1" stopColor="#fff4bd" stopOpacity="0"/></radialGradient>
      <filter id={id('blur')}><feGaussianBlur stdDeviation="14"/></filter>
      <filter id={id('texture')}><feTurbulence type="fractalNoise" baseFrequency=".37" numOctaves="3" stitchTiles="stitch"/></filter>
    </defs>
    <rect width="960" height="510" fill={fill('sky')}/>
    <ellipse cx="335" cy="94" rx="235" ry="125" fill={fill('light')} opacity={band===3?.4:.85}/>
    <circle cx="334" cy="101" r={band===3?23:18} fill="#fff3c6" opacity=".9"/>
    <path d="M0 170Q77 157 168 137Q220 132 269 153Q302 166 375 138Q426 111 502 132Q542 145 595 126Q651 105 706 153Q778 183 834 146Q902 113 960 140V279H0Z" fill="#738d7f" opacity=".58"/>
    <path d="M0 175Q117 129 197 179Q276 203 332 179Q407 158 472 175Q539 194 605 171Q682 144 722 182Q818 214 960 169V302H0Z" fill="#59786b"/>
    <path d="M0 209Q125 170 237 208Q349 231 470 204Q540 191 617 213Q811 247 960 203V302H0Z" fill="#435c43"/>
    <path d="M0 290Q167 189 330 244T641 230Q826 220 960 253V510H0Z" fill={fill('earth')}/>
    {pond?<g>
      <path d="M0 243Q149 268 260 239Q367 218 488 245T752 233Q877 212 960 241V510H0Z" fill={fill('water')}/>
      <path d="M325 241L74 473 295 415ZM347 244L254 477 451 447ZM368 243L456 464 560 432ZM391 245L597 398 661 370Z" fill="#e6dda2" opacity=".19" filter={fill('blur')}/>
      {[...Array(15)].map((_,i)=><path key={i} className="pond-ripple" style={{animationDelay:`-${i*.51}s`}} d={`M${(i*97)%700-55} ${244+i*4}q${70+i*6} -8 ${170+i*8} 1`} stroke="#eadcaf" opacity=".33" strokeWidth={i%3===0?2:.7} fill="none"/>)}
      {[...Array(18)].map((_,i)=><ellipse key={i} cx={(41+i*173)%960} cy={414+i*5.7} rx={18+(i*7)%46} ry={6+(i*2)%19} fill={['#445546','#4b5d4c','#79806a','#293f37'][i%4]} opacity=".88"/>)}
      <image href={pondLight} x="0" y="0" width="960" height="510" preserveAspectRatio="none"/>
      {band>0?<rect width="960" height="510" fill={['transparent','#e8c484','#ac5235','#142e4d'][band]} opacity={[0,.10,.21,.64][band]}/>:null}
      {[...Array(9)].map((_,i)=><path key={i} className="pond-ripple" style={{animationDelay:`-${i*.51}s`}} d={`M${(i*97)%640-30} ${250+i*2}q${45+i*5} -5 ${110+i*8} 1`} stroke="#f0e5bc" opacity=".33" strokeWidth={i%3===0?1.6:.7} fill="none"/>)}
      {Array.from({length:fishCount},(_,i)=><Fish key={i} i={i}/>)}
    </g>:<path d="M0 306Q243 339 413 301T960 278V510H0Z" fill="#35483b" opacity=".72"/>}
    {!pond?<path d="M0 226Q77 191 138 219L229 260Q106 253 55 293L0 306ZM960 232Q877 217 850 244Q824 256 739 262Q857 285 960 304Z" fill="#293d31"/>:null}
    {reeds?<g>{[7,35,63,91,122,152,180,779,810,840,868,897,927,956].map((x,i)=><Reed key={x} x={x} y={i<7?283-i*3:265+(i-7)*4} angle={(i*29)%34-17} scale={.48+(i*7%9)*.067} shade={i%2?'#a99a56':'#6e754a'}/>)}</g>:null}
    {visibleBird?<g><path d="M958 211q-100-48-301-60l-66-7m170 18q-24-24-55-39" fill="none" stroke="#493d2a" strokeLinecap="round" strokeWidth="5"/>
      <g className={dive?'pond-dive':flight?'pond-flight':undefined} transform="translate(637 117)"><Kingfisher/></g>
      {dive?<g className="pond-splash" fill="none" stroke="#ece7b6"><ellipse cx="530" cy="252" rx="26" ry="6"/><ellipse cx="530" cy="252" rx="38" ry="8" opacity=".5"/></g>:null}
    </g>:null}
    <rect width="960" height="510" filter={fill('texture')} opacity=".075" pointerEvents="none"/>
  </svg>;
}
