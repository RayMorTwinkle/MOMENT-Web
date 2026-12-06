(function(){
'use strict';
const names=['一池涟漪','浮游气泡','一方沙庭','墨入水中','随手成花','漂浮石子'];
const canvas=document.getElementById('canvas'),ctx=canvas.getContext('2d');
const colors=['#a2b49b','#b8cbd3','#c3a58e','#b7a8c1'];
const mq=matchMedia('(prefers-reduced-motion: reduce)');
const reduced=()=>mq.matches||document.body.classList.contains('no-motion');
let w=1,h=1,toy=0,items=[],raf=0,running=false,pointer=null,last=null,held=null,clock=0,previous=0,dirty=true;
const limit=[55,30,45,55,350,12];
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function resize(){
 const b=canvas.getBoundingClientRect();if(!b.width||!b.height)return;
 const ow=w,oh=h;w=b.width;h=b.height;
 const dpr=Math.min(devicePixelRatio||1,3,Math.sqrt(2400000/(w*h)));
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
 for(const p of items){p.x*=w/ow;p.y*=h/oh}
 dirty=true;request();
}
function seed(){
 items=[];
 if(toy===1||toy===5)for(let i=0;i<12;i++){
  const cols=3,rows=4,col=i%cols,row=Math.floor(i/cols);
  items.push({x:w*(.18+.32*col)+Math.random()*w*.045,y:h*(.15+.22*row)+Math.random()*h*.045,r:Math.min(w,h)*(.041+Math.random()*.025),c:colors[i%4],phase:Math.random()*Math.PI*2,age:0});
 }
}
function ellipse(x,y,rx,ry,fill,stroke=null,width=1){
 ctx.beginPath();ctx.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);
 if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
}
function line(d,color,width=1){ctx.beginPath();d();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
function atmosphere(){
 const g=ctx.createRadialGradient(w*.5,h*.46,0,w*.5,h*.46,Math.max(w,h)*.57);
 g.addColorStop(0,toy===0?'#b8cbd32e':toy===2?'#d3bba72a':'#ffffff29');g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
}
function draw(){
 ctx.clearRect(0,0,w,h);atmosphere();ctx.lineCap='round';ctx.lineJoin='round';
 if(toy===0){
  // Quiet pool, with a restrained suggestion of water even before touching.
  const cx=w*.5,cy=h*.48,base=Math.min(w,h)*.30;
  for(let j=0;j<4;j++)ellipse(cx,cy,base+j*12,(base+j*12)*.58,null,'#96b2b41c',.8);
  for(const p of items){
   const age=reduced()?400:clock-p.born,fade=Math.max(0,1-age/2100);
   for(let j=0;j<5;j++){
    const r=age*.095-j*12;if(r<1)continue;
    ctx.globalAlpha=fade*(1-j*.105);
    ellipse(p.x,p.y,r,r*.91,null,j%2?'#c0d2d2':'#7d9fa5',1.25-j*.08);
    ellipse(p.x,p.y,r+1,r*.91+1,null,'#f8fbf8',.65);
   }
  }
  ctx.globalAlpha=1;
 }else if(toy===1||toy===5){
  for(const p of items){
   const y=p.y+(reduced()||p===held?0:Math.sin(clock*.00075+p.phase)*6);
   const r=p.r,ry=toy===5?r*.72:r;
   if(toy===5)ellipse(p.x+1,y+ry*.78,r*.87,ry*.4,'#776d5e18');
   const g=ctx.createRadialGradient(p.x-r*.35,y-ry*.45,r*.04,p.x,y,r*1.1);
   g.addColorStop(0,toy===1?'#ffffffd9':'#f7f0e3');g.addColorStop(.34,p.c+(toy===1?'43':'ee'));g.addColorStop(.83,p.c+(toy===1?'7b':'ed'));g.addColorStop(1,toy===1?'#ffffff8c':'#8a8d7d');
   ellipse(p.x,y,r,ry,g,toy===1?p.c+'be':'#87887845',.85);
   if(toy===1){ctx.globalAlpha=.7;line(()=>ctx.arc(p.x,y,r*.72,3.85,5.1),'#ffffff',1.9);ctx.globalAlpha=1}
  }
 }else if(toy===2){
  // One render per input frame, finite local influence; no static idle redraw.
  const step=6,spacing=10,cols=Math.ceil(w/step)+2,rows=Math.ceil(h/spacing)+2;
  const field=new Float32Array(cols*rows);
  for(const p of items){
   const x0=Math.max(0,Math.floor((p.x-36)/step)),x1=Math.min(cols-1,Math.ceil((p.x+36)/step)),y0=Math.max(0,Math.floor((p.y-36)/spacing)),y1=Math.min(rows-1,Math.ceil((p.y+36)/spacing));
   for(let yi=y0;yi<=y1;yi++)for(let xi=x0;xi<=x1;xi++){const dx=xi*step-p.x,dy=yi*spacing-p.y,d2=dx*dx+dy*dy;if(d2<1296)field[yi*cols+xi]+=Math.exp(-d2/550)*(dy>=0?1:-1)*4;}
  }
  for(let yi=0;yi<rows;yi++){
   ctx.beginPath();for(let xi=0;xi<cols;xi++){const y=yi*spacing+clamp(field[yi*cols+xi],-20,20);if(xi===0)ctx.moveTo(0,y);else ctx.lineTo(xi*step,y)}
   ctx.strokeStyle=yi%3===0?'#a98d734b':'#bba58d57';ctx.lineWidth=.85;ctx.stroke();
  }
 }else if(toy===3){
  for(const p of items){
   const age=reduced()?850:clock-p.born,r=p.r+age*.027;
   const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
   g.addColorStop(0,p.c+'65');g.addColorStop(.46,p.c+'38');g.addColorStop(1,p.c+'00');
   ctx.globalAlpha=Math.max(0,1-age/4800);
   ellipse(p.x,p.y,r,r*.92,g);
  }
  ctx.globalAlpha=1;
 }else if(toy===4){
  const cx=w/2,cy=h/2,rad=Math.min(w,h)*.43;
  ellipse(cx,cy,rad,rad,null,'#9ea99540',.8);ellipse(cx,cy,rad*.68,rad*.68,null,'#9ea99520',.8);
  for(let k=0;k<8;k++){
   const a=k*Math.PI/4,c=Math.cos(a),s=Math.sin(a);
   line(()=>{ctx.moveTo(cx,cy);ctx.lineTo(cx+rad*c,cy+rad*s)},'#9ea99519',.7);
   for(const p of items){const dx=p.x-cx,dy=p.y-cy;const x=cx+dx*c-dy*s,y=cy+dx*s+dy*c;ellipse(x,y,2.1,2.1,p.c+'b9')}
  }
 }
 dirty=false;
}
function animated(){return !reduced()&&(toy===1||toy===5||(toy===0||toy===3)&&items.length>0)}
function tick(t){
 raf=0;if(!running)return;
 if(previous)clock+=Math.min(100,t-previous);previous=t;
 if(!reduced()&&(toy===0||toy===3))items=items.filter(p=>clock-p.born<(toy===0?2100:4800));
 draw();if(animated())request();else previous=0;
}
function request(){if(running&&!raf)raf=requestAnimationFrame(tick)}
function stop(){running=false;cancelAnimationFrame(raf);raf=0;pointer=null;last=null;held=null;previous=0}
function start(n){stop();toy=n;clock=0;items=[];running=true;resize();seed();dirty=true;request()}
function point(e,b){return{x:clamp(e.clientX-b.left,0,w),y:clamp(e.clientY-b.top,0,h)}}
function feed(p,first){
 if(toy===1){
  if(!first)return;
  const i=items.findIndex(q=>distance(p,{x:q.x,y:q.y+(reduced()?0:Math.sin(clock*.00075+q.phase)*6)})<q.r+8);
  if(i>=0)items.splice(i,1);else items.push({...p,r:Math.min(w,h)*.055,c:colors[items.length%4],phase:Math.random()*6,age:0});
  if(!items.length)seed();
 }else if(toy===5){
  if(first)held=items.reduce((a,b)=>distance(b,p)<distance(a,p)?b:a,items[0]);
  if(held){held.x=clamp(p.x,held.r,w-held.r);held.y=clamp(p.y,held.r,h-held.r)}
 }else{
  items.push({...p,born:clock,r:16+Math.random()*7,c:colors[Math.floor(Math.random()*4)]});
 }
 if(items.length>limit[toy])items.splice(0,items.length-limit[toy]);
 dirty=true;
}
function sample(p){
 if(!last){feed(p,true);last=p;return}
 if(toy===1)return;
 if(toy===5){feed(p,false);last=p;return}
 const spacing=[13,12,7,8,3,5][toy],dist=distance(p,last);
 if(dist<spacing)return;
 const count=Math.min(60,Math.floor(dist/spacing)),origin=last;
 for(let i=1;i<=count;i++){const f=i/count;feed({x:origin.x+(p.x-origin.x)*f,y:origin.y+(p.y-origin.y)*f},false)}
 last=p;
}
canvas.addEventListener('pointerdown',e=>{
 if(!running||pointer!==null||e.button!==0)return;
 pointer=e.pointerId;last=null;canvas.setPointerCapture(e.pointerId);sample(point(e,canvas.getBoundingClientRect()));request();
});
canvas.addEventListener('pointermove',e=>{
 if(e.pointerId!==pointer)return;
 const b=canvas.getBoundingClientRect(),samples=e.getCoalescedEvents?.()||[];
 for(const event of samples)sample(point(event,b));
 sample(point(e,b));if(dirty)request();
});
function release(e){if(e.pointerId!==pointer)return;pointer=null;last=null;held=null}
canvas.addEventListener('pointerup',e=>{if(e.pointerId===pointer){sample(point(e,canvas.getBoundingClientRect()));request()}release(e)});
canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);
window.addEventListener('resize',()=>{if(running)resize()});
mq.addEventListener?.('change',()=>{if(running)request()});
window.Toys={names,start,stop};
})();
