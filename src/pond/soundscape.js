// Local synthesis only. Wind in foliage, soft running water and distant calls.
export function natureAudio(ctx){
 const out=ctx.createGain()
 out.gain.setValueAtTime(0,ctx.currentTime)
 out.gain.linearRampToValueAtTime(.32,ctx.currentTime+1.5)
 out.connect(ctx.destination)
 const buffer=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate)
 const samples=buffer.getChannelData(0)
 for(let j=0;j<samples.length;j++)samples[j]=Math.random()*2-1
 for(const [frequency,level,period] of [[450,.76,.125],[2750,.14,.44],[6200,.04,.16]]){
  const breeze=ctx.createBufferSource()
  const filter=ctx.createBiquadFilter()
  const gain=ctx.createGain()
  filter.type='bandpass'
  filter.frequency.value=frequency
  filter.Q.value=1.3
  breeze.buffer=buffer
  breeze.loop=true
  gain.gain.value=level
  const lfo=ctx.createOscillator(),depth=ctx.createGain()
  lfo.frequency.value=period
  depth.gain.value=level*.35
  lfo.connect(depth).connect(gain.gain)
  lfo.start()
  breeze.connect(filter).connect(gain).connect(out)
  breeze.start()
 }
 function chirp(at=ctx.currentTime){
  const pitch=1740+Math.random()*930
  for(let i=0;i<3;i++){
   const start=at+.1+i*.205
   const voice=ctx.createOscillator(),gain=ctx.createGain()
   voice.frequency.setValueAtTime(pitch,start)
   voice.frequency.linearRampToValueAtTime(pitch*1.32,start+.055)
   voice.frequency.exponentialRampToValueAtTime(pitch*(i===2?.66:1.12),start+.18)
   gain.gain.setValueAtTime(0,start)
   gain.gain.linearRampToValueAtTime(.047,start+.039)
   gain.gain.exponentialRampToValueAtTime(.0001,start+.2)
   voice.connect(gain).connect(out)
   voice.start(start)
   voice.stop(start+.21)
  }
 }
 function splash(strength,at=ctx.currentTime){
  // Spray is mostly high frequencies; a lower, short pressure pulse marks entry.
  for(const [offset,frequency,level,decay] of [[0,340,1.34,.24],[.018,1950,.8,.29],[.087,4400,.54,.58],[.184,850,.48,.41]]){
   const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
   const begin=at+offset
   source.buffer=buffer
   filter.type='bandpass'
   filter.frequency.setValueAtTime(frequency,begin)
   filter.frequency.exponentialRampToValueAtTime(frequency*1.9,begin+decay)
   gain.gain.setValueAtTime(0,begin)
   gain.gain.linearRampToValueAtTime(level*strength,begin+.016)
   gain.gain.exponentialRampToValueAtTime(.0001,begin+decay)
   source.connect(filter).connect(gain).connect(out)
   source.start(begin,Math.random()*4,decay)
  }
 }
 return {splash,chirp,out}
}

export function soundscape(){
 const ctx=new AudioContext()
 const {out,chirp:call,splash}=natureAudio(ctx)
 let timer
 function chirp(){
  call()
  timer=setTimeout(chirp,7400+Math.random()*14500)
 }
 timer=setTimeout(chirp,1500)
 function visibility(){if(document.hidden)ctx.suspend();else ctx.resume()}
 document.addEventListener('visibilitychange',visibility)
 const stop=()=>{
  clearTimeout(timer)
  document.removeEventListener('visibilitychange',visibility)
  out.gain.setTargetAtTime(0,ctx.currentTime,.055)
  setTimeout(()=>ctx.close(),300)
 }
 stop.splash=splash
 return stop
}
