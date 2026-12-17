import React from 'react'
export default function Art({i,flying=false}) {
 return <svg viewBox="0 0 120 100" width="100%" overflow="visible" aria-hidden>
 {[
 <g stroke="#473426" strokeWidth="1">
 <path d="M48 77l5 11h7m1-14 3 14h7" stroke="#f37c39" strokeWidth="4"/>
 <path fill="#154466" d="M32 58 2 84l37-6z"/>
 <path fill="#ea822a" d="M40 38Q96 27 74 71Q58 94 22 71Z"/>
 <path fill="#fff6ce" d="M57 37Q65 64 78 55L77 36"/>
 <path fill="#09527a" d="M15 73Q30 51 38 27C42 2 81 8 83 31L66 41 53 39Q46 69 15 73"/>
 <path fill="#2bbfd0" stroke="none" d="M42 22Q58 3 79 21L62 17 66 22 54 18 57 24Z"/>
 <path fill="#ff9a36" d="M47 32 71 30Q64 49 47 32"/>
 <path fill="#242e35" d="M75 27 118 37 76 35Z"/>
 <circle cx="69" cy="27" r="5"/><circle cx="70" cy="25" r="1.7" fill="white"/>
 <g className={flying?'flap':''}><path fill="#097da5" d="M56 43Q25 28 12 76Q65 66 56 43"/><path fill="#55dfec" stroke="none" d="M55 44Q34 37 13 74Q23 40 55 44M45 49l-9 8 4-8m11 4-9 7 4-7"/></g></g>,
 <g>{[0,1,2,3,4].map(k=><g key={k} transform={'translate('+ (18+k*19)+' 98) rotate('+ (k*10-20)+')'}><path fill="#88ad39" d="M0 0Q-8-48-28-50L0 0Q7-40 26-53Z"/><path stroke="#c5cf69" strokeWidth="2" d="M0 0V-68"/><path stroke="#a56129" strokeWidth="8" strokeLinecap="round" d="M0-60v-20"/></g>)}</g>,
 <g><ellipse cx="58" cy="78" rx="55" ry="14" fill="#539345"/>{[-60,-30,0,30,60].map(a=><path key={a} transform={'rotate('+a+' 60 77)'} fill="#ffb9ca" stroke="#ef749d" d="M60 77Q28 56 60 14Q92 56 60 77"/>)}
 <ellipse cx="60" cy="69" rx="14" ry="6" fill="#ffd555"/></g>,
 <g fill="#c44a25"><path d="M56 45Q0 0 5 42Q10 49 56 51M64 45Q120 0 115 42Q110 49 64 51M56 51Q1 50 15 69ZM64 51Q119 50 105 69Z" fill="#fff7cf" stroke="#986f35" opacity=".88"/><path d="M56 40h8l-4 60Z"/><circle cx="60" cy="35" r="7"/></g>,
 <g fill="#ee8833"><path d="M41 50 6 26Q17 50 6 74ZM50 40 65 21 81 41M54 58l11 21 12-20"/><path fill="#ffca69" d="M28 50Q77 6 113 50Q77 94 28 50"/><path d="M68 32Q50 60 83 65L73 49 92 35"/><circle cx="96" cy="46" r="4" fill="#253734"/></g>
 ][i]}
 </svg>
}
