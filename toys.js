(function(){
const names=['一池涟漪','浮游气泡','一方沙庭','墨入水中','随手成花','漂浮石子'];
const canvas=document.getElementById('canvas'),ctx=canvas.getContext('2d');
let w=1,h=1,dpr=1,toy=0,items=[],raf=0,down=false,last=null,running=false,frame=0;
const systemReduced=matchMedia('(prefers-reduced-motion: reduce)');const reduced={get matches(){return systemReduced.matches||document.body.classList.contains('no-motion')}};
const colors=['#a2b49b','#b8cbd3','#c3a58e','#b7a8c1'];
function resize(){let b=canvas.getBoundingClientRect();if(!b.width||!b.height)return;w=b.width;h=b.height;dpr=Math.min(devicePixelRatio||1,2);canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);draw()}
function seed(){items=[];if(toy===1||toy===5)for(let i=0;i<12;i++)items.push({x:w*(.15+Math.random()*.7),y:h*(.13+Math.random()*.74),r:15+Math.random()*22,c:colors[i%4],p:Math.random()*6.28});}
function circle(x,y,r,c,a=1){ctx.globalAlpha=a;ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,Math.PI*2);ctx.fill();ctx.globalAlpha=1}
function draw(){ctx.clearRect(0,0,w,h);frame++;
if(toy===0){for(const p of items){ctx.strokeStyle='#85a5ab';ctx.lineWidth=1.1;ctx.globalAlpha=Math.max(0,1-p.age/105)*.65;for(let j=0;j<3;j++){ctx.beginPath();ctx.arc(p.x,p.y,Math.max(1,p.age*1.2-j*15),0,Math.PI*2);ctx.stroke()}ctx.globalAlpha=1;if(!reduced.matches)p.age++}items=items.filter(p=>p.age<105)}
if(toy===1||toy===5){for(const p of items){let y=p.y+(reduced.matches?0:Math.sin(frame*.012+p.p)*7);let g=ctx.createRadialGradient(p.x-p.r*.3,y-p.r*.4,1,p.x,y,p.r);g.addColorStop(0,'#ffffffb8');g.addColorStop(.35,p.c+'88');g.addColorStop(1,p.c+(toy===1?'70':'dd'));circle(p.x,y,p.r,g);if(toy===1){ctx.strokeStyle=p.c;ctx.lineWidth=.7;ctx.beginPath();ctx.arc(p.x,y,p.r,0,Math.PI*2);ctx.stroke()}}}
if(toy===2){ctx.strokeStyle='#baa78f55';ctx.lineWidth=.8;for(let y=5;y<h;y+=8){ctx.beginPath();ctx.moveTo(0,y);for(let x=0;x<=w;x+=9){let offset=0;for(const p of items){let dist=Math.hypot(x-p.x,y-p.y);if(dist<33)offset+=Math.sin(dist/33*Math.PI)*5}ctx.lineTo(x,y+Math.min(offset,25))}ctx.stroke()}for(const p of items)circle(p.x,p.y,2,'#c1a98c',.25)}
if(toy===3){for(const p of items){let r=p.r+p.age*.24;let g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);g.addColorStop(0,p.c+'55');g.addColorStop(1,p.c+'00');circle(p.x,p.y,r,g,Math.max(0,1-p.age/240));if(!reduced.matches)p.age++}items=items.filter(p=>p.age<240)}
if(toy===4){ctx.strokeStyle='#aeb5a440';ctx.lineWidth=1;ctx.beginPath();ctx.arc(w/2,h/2,Math.min(w,h)*.42,0,Math.PI*2);ctx.stroke();for(const p of items){for(let k=0;k<8;k++){let a=k*Math.PI/4;let dx=p.x-w/2,dy=p.y-h/2;circle(w/2+dx*Math.cos(a)-dy*Math.sin(a),h/2+dx*Math.sin(a)+dy*Math.cos(a),2.5,p.c,.8)}}}
}
function loop(){if(!running)return;draw();if(!reduced.matches)raf=requestAnimationFrame(loop)}
function stop(){running=false;cancelAnimationFrame(raf)}
function start(n){stop();toy=n;items=[];resize();seed();running=true;loop()}
function point(e){let b=canvas.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top}}
function touch(p,first){if(toy===1){if(!first)return;let i=items.findIndex(q=>Math.hypot(p.x-q.x,p.y-q.y)<q.r+10);if(i>=0)items.splice(i,1);else items.push({...p,r:23,c:colors[items.length%4],p:Math.random()*6});if(items.length===0)seed()}
else if(toy===5){if(first){last=items.reduce((a,b)=>Math.hypot(b.x-p.x,b.y-p.y)<Math.hypot(a.x-p.x,a.y-p.y)?b:a,items[0]);}if(last){last.x=p.x;last.y=p.y}}
else{items.push({...p,age:0,r:18,c:colors[Math.floor(Math.random()*4)]});if(reduced.matches&&toy===0)items[items.length-1].age=25;if(items.length> (toy===2?45:toy===4?350:55))items.shift()}if(items.length>30&&toy===1)items.shift();draw()}
canvas.addEventListener('pointerdown',e=>{down=true;canvas.setPointerCapture(e.pointerId);touch(point(e),true)});
canvas.addEventListener('pointermove',e=>{if(down)touch(point(e),false)});
function release(){down=false;last=null}canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
window.addEventListener('resize',resize);
window.Toys={names,start,stop};
})();
