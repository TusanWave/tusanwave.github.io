(()=>{
const $=id=>document.getElementById(id), canvas=$('form'),ctx=canvas.getContext('2d'),stage=canvas.parentElement;
const {sin,cos,PI,hypot}=Math, tau=2*PI, reduce=matchMedia('(prefers-reduced-motion: reduce)');
let w,h,frame,phase=.12,tx=0,ty=0,rx=0,ry=0,last=0,visible=true,paused=reduce.matches,shape=0;
const figures=['Torus Knot','Helix','Orbit'];
const norm=a=>{const n=hypot(...a)||1;return a.map(x=>x/n)}
const cross=([x,y,z],[i,j,k])=>[y*k-z*j,z*i-x*k,x*j-y*i]
function path(t){
 if(shape===1)return [2.24*cos(t),1.08*sin(3*t+.4),1.23*sin(2*t)]
 if(shape===2)return [2.02*cos(t),1.38*sin(t),1.26*cos(t*4+.42)]
 const r=1.69+.73*cos(t*3)
 return [r*cos(2*t),r*sin(2*t),1.07*sin(3*t)]
}
let rings=[],depth=new Float32Array(0)
const xx=new Float32Array(20000),yy=new Float32Array(20000),zz=new Float32Array(20000)
const cs=Array.from({length:48},(_,i)=>cos(tau*i/48)),sn=cs.map((_,i)=>sin(tau*i/48))
function make(){
 rings=[]
 const count=[310,268,218][shape]
 for(let i=0;i<count;i++){
  const a=tau*i/count,center=path(a),p=path(a-.001),t=norm(path(a+.001).map((v,k)=>v-p[k])),u=norm(cross(t,[0,0,1])),v=cross(t,u)
  const radius=[.586,.54,.64][shape]*(1+.13*cos(6*a))
  rings.push([center,u.map(x=>x*radius),v.map(x=>x*radius)])
 }
}
function draw(){
 if(!w||!h)return
 const light=document.documentElement.classList.contains('light')
 ctx.clearRect(0,0,w,h)
 const A=.34+.22*sin(phase)+ry,B=-.4+.25*sin(phase*.77)+rx,C=-.46+.09*cos(phase*.8)
 const ca=cos(A),sa=sin(A),cb=cos(B),sb=sin(B),cc=cos(C),sc=sin(C)
 function project([x,y,z]){
  const a=y*ca-z*sa,b=y*sa+z*ca,c=x*cb+b*sb
  return [c*cc-a*sc,a*cc+c*sc,b*cb-x*sb]
 }
 let x0=9,y0=9,x1=-9,y1=-9
 const stack=rings.map(([c,u,v])=>{
  const [x,y,z]=project(c),[a,b,d]=project(u),[e,f,g]=project(v),dx=hypot(a,e),dy=hypot(b,f)
  x0=Math.min(x0,x-dx);x1=Math.max(x1,x+dx);y0=Math.min(y0,y-dy);y1=Math.max(y1,y+dy)
  return {x,y,z,a,b,d,e,f,g}
 })
 let portrait=w<h*1.25
 let sx=Math.min(w*(portrait?.93:.74),h*2.14)/(x1-x0),sy=Math.min(h*(portrait?.73:.91),w*1.05)/(y1-y0)
 const X=w/2-(x0+x1)*sx/2,Y=h*(portrait?.47:.49)-(y0+y1)*sy/2
 const ratio=canvas.width/w
 // A small software depth buffer keeps the far side of the wire surface hidden.
 const cols=48,N=stack.length, count=N*cols
 const dx=Math.min(1,1200/w),W=Math.ceil(w*dx),H=Math.ceil(h*dx)
 if(depth.length!==W*H)depth=new Float32Array(W*H)
 depth.fill(-20)
 for(let i=0;i<N;i++){
  const {x,y,z,a,b,d,e,f,g}=stack[i]
  for(let j=0;j<cols;j++){
   const p=i*cols+j,m=cs[j],n=sn[j]
   xx[p]=(X+(x+a*m+e*n)*sx)*dx;yy[p]=(Y+(y+b*m+f*n)*sy)*dx
   zz[p]=z+d*m+g*n
  }
 }
 function triangle(i,j,k){
  const ax=xx[i],ay=yy[i],az=zz[i],bx=xx[j],by=yy[j],cx=xx[k],cy=yy[k]
  const ex=bx-ax,ey=by-ay,fx=cx-ax,fy=cy-ay,area=ex*fy-fx*ey
  if(area<.001)return
  const l=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),r=Math.min(W-1,Math.max(ax,bx,cx))
  const t=Math.max(0,Math.ceil(Math.min(ay,by,cy))),bt=Math.min(H-1,Math.max(ay,by,cy))
  const u=fy/area,v=-ey/area,z1=zz[j]-az,z2=zz[k]-az
  for(let y=t;y<=bt;y++){
   let b=(l-ax)*u-(y-ay)*fx/area,c=(l-ax)*v+(y-ay)*ex/area
   for(let x=l,o=y*W+l;x<=r;x++,o++,b+=u,c+=v){
    if(b>=0&&c>=0&&b+c<=1){
     const z=az+b*z1+c*z2
     if(z>depth[o])depth[o]=z
    }
   }
  }
 }
 for(let i=0;i<count;i++){
  const j=(i+1)%cols?i+1:i+1-cols,k=(i+cols)%count,l=(j+cols)%count
  triangle(i,j,k);triangle(k,j,l)
 }
 ctx.setTransform(ratio/dx,0,0,ratio/dx,0,0)
 const paths=Array.from({length:9},()=>new Path2D())
 function visible(i,j){
  const x=Math.round((xx[i]+xx[j])*.5),y=Math.round((yy[i]+yy[j])*.5)
  return (zz[i]+zz[j])*.5+.057>=depth[y*W+x]
 }
 for(let i=0;i<N;i++){
  let path
  for(let j=0;j<cols;j++){
   const p=i*cols+j,q=i*cols+(j+1)%cols,k=(p+cols)%count,l=(q+cols)%count
   const face=(xx[q]-xx[p])*(yy[k]-yy[p])-(xx[k]-xx[p])*(yy[q]-yy[p])
   if(face<0||!visible(p,q)){path=null;continue}
   const value=Math.max(1,Math.min(8,Math.round(5+zz[p]*1.9)))
   const pen=paths[value]
   if(path!==pen)pen.moveTo(xx[p],yy[p])
   pen.lineTo(xx[q],yy[q]);path=pen
   if(j%3===0&&visible(p,k)){paths[0].moveTo(xx[p],yy[p]);paths[0].lineTo(xx[k],yy[k])}
  }
 }
 ctx.strokeStyle=light?'#111':'#fff';ctx.lineCap='round'
 paths.forEach((p,i)=>{ctx.lineWidth=(i?(portrait?.93:1.18):.67)*dx;ctx.globalAlpha=i?.15+.105*i:.23;ctx.stroke(p)})
 ctx.globalAlpha=1

}
function size(){
 w=stage.clientWidth;h=stage.clientHeight
 const r=Math.min(2,devicePixelRatio||1)
 canvas.width=w*r;canvas.height=h*r;draw()
}
function animate(now){
 frame=0
 if(!visible||document.hidden||paused)return
 if(now-last>=1000/40){
  phase+=Math.min(.055,(now-last)/1000)*.37;last=now
  rx+=(tx-rx)*.08;ry+=(ty-ry)*.08;draw()
 }
 frame=requestAnimationFrame(animate)
}
function update(){
 cancelAnimationFrame(frame);frame=0
 $('pause').setAttribute('aria-label',paused?'Play animation':'Pause animation')
 $('pause').innerHTML=paused?'<svg viewBox="0 0 24 24"><path d="M7 5 19 12 7 19Z" fill="currentColor"/></svg>':'<svg viewBox="0 0 24 24"><path d="M9 5v14m6-14v14" stroke-width="3"/></svg>'
 if(visible&&!document.hidden&&!paused)frame=requestAnimationFrame(animate)
}
function change(step){
 shape=(shape+step+3)%3;make();draw()
 $('number').textContent='FIG. 0'+(shape+1);$('shape').textContent=figures[shape]
 if(!reduce.matches)canvas.animate([{opacity:.25,transform:'scale(.95)'},{opacity:1,transform:'none'}],{duration:460,easing:'ease-out'})
}
$('prev').onclick=()=>change(-1);$('next').onclick=()=>change(1)
$('pause').onclick=()=>{paused=!paused;update()}
canvas.onpointermove=e=>{
 if(paused||reduce.matches)return
 tx=(e.offsetX/w-.5)*1.24;ty=(e.offsetY/h-.5)*.94
}
canvas.onpointerleave=()=>tx=ty=0
reduce.onchange=()=>{paused=reduce.matches;update()}
document.addEventListener('visibilitychange',update)
make();size();update()
new ResizeObserver(size).observe(stage)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(stage)
new MutationObserver(draw).observe(document.documentElement,{attributeFilter:['class']})
})()
