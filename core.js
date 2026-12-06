(function(root){
  'use strict';
  const TARGET=[.5,.3,.2], TEN_MIN=600000, WEEK=7*86400000;
  function defaults(){return {packs:['daily','fun'],ratio:[5,3,2],auto:true,sound:false,haptic:false,motion:true,remind:true,theme:'auto'}}
  function fresh(){return {v:2,prefs:defaults(),wordId:null,history:{},mode:0,lastExit:0,days:{},word:0,revealed:false,rest:0,toy:0,seen:{}}}
  function dayKey(ms){const d=new Date(ms);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
  function bucket(s,ms){const k=dayKey(ms);return s.days[k]||(s.days[k]={time:[0,0,0],words:0,toys:0,rests:0})}
  function recent(s,now){const d=new Date(now);d.setHours(0,0,0,0);d.setDate(d.getDate()-6);const start=dayKey(d.getTime());return Object.entries(s.days).filter(([k])=>k>=start&&k<=dayKey(now)).map(([,v])=>v)}
  function totals(s,now){return recent(s,now).reduce((a,b)=>({time:a.time.map((x,i)=>x+(b.time[i]||0)),words:a.words+b.words,toys:a.toys+b.toys,rests:a.rests+b.rests}),{time:[0,0,0],words:0,toys:0,rests:0})}
  function weights(t,ratio=[5,3,2]){const sum=t.reduce((a,b)=>a+b,0);const r=ratio.reduce((a,b)=>a+b,0);const w=ratio.map(x=>x/r).map((p,i)=>Math.max(0,p*(sum+60000)-t[i]));const n=w.reduce((a,b)=>a+b,0);return w.map(x=>x/n)}
  function choose(t,random=Math.random,ratio=[5,3,2]){let x=random();const p=weights(t,ratio);for(let i=0;i<2;i++){x-=p[i];if(x<0)return i}return 2}
  function shouldChoose(cold,lastExit,now){return cold||!lastExit||now-lastExit>=TEN_MIN}
  function addTime(s,mode,start,end){if(end<=start)return;while(start<end){let next=new Date(start);next.setHours(24,0,0,0);const stop=Math.min(end,next.getTime());bucket(s,start).time[mode]+=stop-start;start=stop}}
  function migrate(o){const f=fresh();if(!o||![1,2].includes(o.v))return f;return {...f,...o,v:2,prefs:{...defaults(),...o.prefs},history:o.history||{}}}
  root.MomentCore={TARGET,defaults,migrate,fresh,bucket,dayKey,totals,weights,choose,shouldChoose,addTime};
})(typeof module==='object'?module.exports:window);
