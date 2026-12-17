import * as T from 'three'
const {sin,cos,PI}=Math
function canvas(width,height){
 const el=document.createElement('canvas')
 el.width=width;el.height=height
 return el.getContext('2d')
}
function texture(ctx){
 const t=new T.CanvasTexture(ctx.canvas)
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return t
}

export function bark(rand){
 const c=canvas(256,512)
 c.fillStyle='#725337';c.fillRect(0,0,256,512)
 for(let j=0;j<3700;j++){
 const x=rand()*256,y=rand()*512
 c.strokeStyle=rand()<.55?'#261708':'#cfa277'
 c.globalAlpha=.1+rand()*.46;c.lineWidth=rand()*3
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+4*rand(),y+11,x+rand()*7-4,y+rand()*63);c.stroke()
 }
 return texture(c)
}
