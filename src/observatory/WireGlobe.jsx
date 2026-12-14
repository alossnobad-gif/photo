import React,{useEffect,useRef,useState} from 'react';
import {Crosshair, Minus, Plus, RotateCcw} from 'lucide-react';
import coast from './coast.json';

const rad=Math.PI/180;
const range=(first,last,step)=>Array.from({length:Math.floor((last-first)/step)+1},(_,i)=>first+i*step);
const toVector=([lon,lat])=>[Math.cos(lat*rad)*Math.sin(lon*rad),Math.sin(lat*rad),Math.cos(lat*rad)*Math.cos(lon*rad)];
const grid=[
 ...range(-75,75,15).map(lat=>range(-180,180,4).map(lon=>toVector([lon,lat]))),
 ...range(-180,165,15).map(lon=>range(-90,90,4).map(lat=>toVector([lon,lat]))),
];
const shoreline=coast.map(line=>line.map(toVector));
const initial={yaw:105,pitch:27,zoom:1};
const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));

function draw(ctx,w,h,{yaw,pitch,zoom}){
 const cx=w*.5,cy=h*.485,unit=Math.min(w/2.95,h/2.43),r=unit*zoom;
 const ay=yaw*rad,ax=pitch*rad,s=Math.sin(ay),c=Math.cos(ay),sp=Math.sin(ax),cp=Math.cos(ax);
 const project=([x,y,z])=>{
  const a=x*c-z*s,b=x*s+z*c;
  return [cx+a*r,cy-(y*cp-b*sp)*r,y*sp+b*cp];
 };
 ctx.clearRect(0,0,w,h);
 function ellipse(rx,ry,angle,color,dash=[]){
  ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,angle,0,Math.PI*2);
  ctx.strokeStyle=color;ctx.lineWidth=1;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);
 }
 const glow=ctx.createRadialGradient(cx,cy,r*.42,cx,cy,r*1.44);
 glow.addColorStop(0,'#3edbaa17');glow.addColorStop(.67,'#43ffc83b');glow.addColorStop(1,'#31c69500');
 ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
 ellipse(unit*1.17,unit*1.17,0,'#78ebc03f',[2,6]);
 ellipse(unit*1.36,unit*.31,-.19,'#8ffbd26c');
 ellipse(unit*1.21,unit*.43,.66,'#90efc52c',[2,6]);
 for(let i=0;i<120;i++){
  const a=i*Math.PI/60,outer=unit*1.21,inner=outer-(i%10===0?9:3);
  ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*inner,cy+Math.sin(a)*inner);
  ctx.lineTo(cx+Math.cos(a)*outer,cy+Math.sin(a)*outer);
  ctx.strokeStyle=i%10===0?'#9bf6d796':'#7bd8bb44';ctx.stroke();
 }
 const body=ctx.createRadialGradient(cx-r*.31,cy-r*.32,r*.15,cx,cy,r);
 body.addColorStop(0,'#154236ee');body.addColorStop(.8,'#071d18f7');body.addColorStop(1,'#246b55e8');
 ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fillStyle=body;ctx.fill();
 function trace(curves,front,color,width){
  ctx.beginPath();ctx.lineWidth=width;ctx.strokeStyle=color;
  for(const line of curves){
   let prev=project(line[0]);
   for(let i=1;i<line.length;i++){
    const next=project(line[i]),a=(prev[2]>=0)===front,b=(next[2]>=0)===front;
    if(a||b){
     if(a!==b){
      const f=prev[2]/(prev[2]-next[2]),x=prev[0]+(next[0]-prev[0])*f,y=prev[1]+(next[1]-prev[1])*f;
      if(a){ctx.moveTo(prev[0],prev[1]);ctx.lineTo(x,y);}else{ctx.moveTo(x,y);ctx.lineTo(next[0],next[1]);}
     }else{ctx.moveTo(prev[0],prev[1]);ctx.lineTo(next[0],next[1]);}
    }
    prev=next;
   }
  }
  ctx.stroke();
 }
 trace(grid,false,'#6ce1b523',.65);
 trace(grid,true,'#8bf5ce66',.65);
 trace(shoreline,true,'#93fbd1cb',.91);
 ctx.shadowColor='#6bffd0';ctx.shadowBlur=11;ellipse(r,r,0,'#a8ffddcf');ctx.shadowBlur=0;
 ellipse(r*.994,r*.994,0,'#78fcba3a');
 // An instrument reticle, not an observation or an inferred position.
 const markerX=cx+r*.27,markerY=cy-r*.14;
 ctx.strokeStyle='#fbb56bcc';ctx.lineWidth=1;
 ctx.beginPath();ctx.arc(markerX,markerY,7,0,Math.PI*2);ctx.moveTo(markerX-13,markerY);ctx.lineTo(markerX+13,markerY);
 ctx.moveTo(markerX,markerY-13);ctx.lineTo(markerX,markerY+13);ctx.stroke();
 ctx.fillStyle='#c3ffeb';ctx.font='10px ui-monospace, monospace';ctx.textAlign='center';
 ctx.fillText('N',cx,Math.max(13,cy-unit*1.21-5));
 ctx.fillText('S',cx,Math.min(h-5,cy+unit*1.21+13));
 ctx.fillText('W',cx-unit*1.26,cy+4);ctx.fillText('E',cx+unit*1.26,cy+4);
}

export default function WireGlobe(){
 const canvas=useRef(null),gesture=useRef(null);
 const [view,setView]=useState(initial);
 useEffect(()=>{
  const el=canvas.current,ctx=el.getContext('2d');
  if(!ctx)return;
  const paint=()=>{
   const box=el.getBoundingClientRect(),scale=Math.min(window.devicePixelRatio||1,2);
   const width=Math.round(box.width*scale),height=Math.round(box.height*scale);
   if(width!==el.width||height!==el.height){el.width=width;el.height=height;}
   if(!width||!height)return;
   ctx.setTransform(scale,0,0,scale,0,0);draw(ctx,box.width,box.height,view);
  };
  paint();const observer=new ResizeObserver(paint);observer.observe(el);
  return()=>observer.disconnect();
 },[view]);
 function rotate(dx,dy){setView(v=>({...v,yaw:(v.yaw+dx+360)%360,pitch:clamp(v.pitch+dy,-75,75)}));}
 function zoom(delta){setView(v=>({...v,zoom:clamp(Number((v.zoom+delta).toFixed(2)),.74,1.15)}));}
 function onKeyDown(e){
  const steps={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,8],ArrowDown:[0,-8]};
  if(!steps[e.key])return;e.preventDefault();rotate(...steps[e.key]);
 }
 return <div className="station-scope">
  <canvas ref={canvas} width="552" height="415" tabIndex={0} aria-label="三维地球，可拖动或用方向键旋转" onKeyDown={onKeyDown}
   onPointerDown={e=>{if(!e.isPrimary||e.button!==0)return;gesture.current=[e.clientX,e.clientY];e.currentTarget.setPointerCapture(e.pointerId);}}
   onPointerMove={e=>{if(!e.isPrimary||!gesture.current)return;const [x,y]=gesture.current;gesture.current=[e.clientX,e.clientY];rotate((x-e.clientX)*.55,(y-e.clientY)*.48);}}
   onLostPointerCapture={()=>{gesture.current=null;}} onPointerUp={()=>{gesture.current=null;}} onPointerCancel={()=>{gesture.current=null;}}/>
  <div className="station-scope-controls" aria-label="地球视图控制">
   <span><Crosshair size={13}/> <span>地球视图</span></span>
   <button type="button" aria-label="缩小地球" title="缩小" disabled={view.zoom<=.74} onClick={()=>zoom(-.13)}><Minus size={16}/></button>
   <button type="button" aria-label="放大地球" title="放大" disabled={view.zoom>=1.15} onClick={()=>zoom(.13)}><Plus size={16}/></button>
   <button type="button" aria-label="重置地球" title="重置视角" onClick={()=>setView(initial)}><RotateCcw size={14}/></button>
  </div>
 </div>;
}
