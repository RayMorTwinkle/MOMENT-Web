(function(){
'use strict';
const C=MomentCore, native=window.MomentNative, $=id=>document.getElementById(id);
let s=C.fresh();try{const raw=native?native.load():localStorage.getItem('moment-dev');if(raw){const o=JSON.parse(raw);s=C.migrate(o)}}catch{}
let active=false,started=0,sessionStart=0,stats=false,interval=0,railDrag=false;
const now=()=>Date.now();
const labels={daily:'日常英语',advanced:'进阶英语',exam:'四六级 / 考研',ielts:'雅思 / 托福',tech:'科技与计算机',fun:'趣味英语'};
const byId=new Map(DICTIONARY.map(w=>[w.id,w]));
let pool=[],settings=false,audioContext=null;
function rebuildPool(){pool=DICTIONARY.filter(w=>w.packs.some(p=>s.prefs.packs.includes(p)));if(!pool.length){s.prefs.packs=['daily','fun'];pool=DICTIONARY.filter(w=>w.packs.some(p=>s.prefs.packs.includes(p)))}}
rebuildPool();
if(!s.wordId){s.wordId=WORDS[s.word%WORDS.length][0].toLowerCase();if(!byId.has(s.wordId))s.wordId=pool[0].id}
function chooseWord(){
 const eligible=pool.filter(w=>w.id!==s.wordId), list=eligible.length?eligible:pool;
 // Exposure history is not a claim of mastery. Revisit some previously revealed words after a day.
 const due=list.filter(w=>s.history[w.id]&&now()-s.history[w.id]>=86400000);
 let group=list;
 if(due.length&&Math.random()<.15)group=due;
 else {const unseen=list.filter(w=>!s.history[w.id]&&!s.seen[w.id]&&!s.seen[w.word.charAt(0).toUpperCase()+w.word.slice(1)]);if(unseen.length)group=unseen;
 const fun=group.filter(w=>w.packs.includes('fun')&&s.prefs.packs.includes('fun'));if(fun.length&&Math.random()<.25)group=fun}
 s.wordId=group[Math.floor(Math.random()*group.length)].id;s.revealed=false;
}
function feedback(){if(s.prefs.haptic&&native)native.haptic();if(!s.prefs.sound)return;try{audioContext=audioContext||new (window.AudioContext||window.webkitAudioContext)();const o=audioContext.createOscillator(),g=audioContext.createGain();o.type='sine';o.frequency.value=440;g.gain.setValueAtTime(.045,audioContext.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+.09);o.connect(g);g.connect(audioContext.destination);o.start();o.stop(audioContext.currentTime+.1)}catch{}}
function appearance(){const dark=s.prefs.theme==='dark'||(s.prefs.theme==='auto'&&(native?native.dark():matchMedia('(prefers-color-scheme: dark)').matches));document.body.dataset.theme=dark?'dark':'light';document.body.classList.toggle('no-motion',!s.prefs.motion);if(native)native.tint(dark?['#292f2a','#302b27','#28343c'][s.mode]:['#f3f1e8','#f0eae2','#e7eff3'][s.mode],dark)}
function save(){try{const cutoff=C.dayKey(now()-400*86400000);for(const k of Object.keys(s.days))if(k<cutoff)delete s.days[k];const str=JSON.stringify(s);if(native)native.save(str);else localStorage.setItem('moment-dev',str)}catch{}}
function account(){if(active&&started&&!stats){const t=now();C.addTime(s,s.mode,started,t);started=t}}
function currentBucket(){return C.bucket(s,now())}
function markWord(){const word=s.wordId;if(!s.revealed){s.revealed=true;currentBucket().words++;s.seen[word]=(s.seen[word]||0)+1;s.history[word]=now()}}
let renderedWord=null,renderedRest=null;
function renderWord(){
 if(!pool.some(w=>w.id===s.wordId))chooseWord();
 const w=byId.get(s.wordId)||pool[0],meaning=$('meaning'),english=$('english'),changed=renderedWord!==w.id;
 // Remove stale gloss before changing the word. Hidden text is not present in the DOM.
 if(changed||!s.revealed){meaning.classList.remove('revealed');meaning.textContent='';meaning.setAttribute('aria-hidden','true')}
 if(changed){english.textContent=w.word;renderedWord=w.id;english.classList.remove('word-enter');void english.offsetWidth;english.classList.add('word-enter')}
 if(s.revealed){meaning.textContent=w.meaning;meaning.setAttribute('aria-hidden','false');meaning.classList.add('revealed')}
 $('wordTap').setAttribute('aria-label',s.revealed?w.word+'，'+w.meaning+'，下一个词':w.word+'，显示释义');$('wordHint').textContent=s.revealed?'':'轻触';
}
function renderRest(){
 const i=s.rest%RESTS.length,r=RESTS[i],id=REST_SCENE_IDS[i];
 if(renderedRest===id)return;
 renderedRest=id;$('restTitle').textContent=r[0];$('restText').textContent=r[1];
 const scene=$('scene');scene.innerHTML=REST_SCENES[id];scene.dataset.scene=id;scene.classList.remove('scene-enter');void scene.offsetWidth;scene.classList.add('scene-enter');
}
function render(){document.body.dataset.mode=s.mode;['word','play','rest'].forEach((id,i)=>$(id).hidden=i!==s.mode);document.querySelectorAll('#rail button').forEach((b,i)=>{b.classList.toggle('active',i===s.mode);b.setAttribute('aria-pressed',i===s.mode)});renderWord();renderRest();$('toyName').textContent=Toys.names[s.toy%Toys.names.length];Toys.stop();if(active&&s.mode===1&&!stats)Toys.start(s.toy%Toys.names.length);appearance()}
function setMode(i){if(i===s.mode)return;feedback();account();s.mode=i;started=now();if(i===1)currentBucket().toys++;if(i===2)currentBucket().rests++;render();save()}
function next(){feedback();if(s.mode===0){chooseWord();renderWord()}else if(s.mode===1){s.toy=(s.toy+1)%Toys.names.length;currentBucket().toys++;$('toyName').textContent=Toys.names[s.toy];if(active)Toys.start(s.toy)}else{s.rest=(s.rest+1)%RESTS.length;currentBucket().rests++;renderRest()}save()}
function resume(cold){if(active)return;const t=now();const newSession=C.shouldChoose(cold,s.lastExit,t);if(s.prefs.auto&&newSession){s.mode=C.choose(C.totals(s,t).time,Math.random,s.prefs.ratio);if(s.mode===0){chooseWord()}else if(s.mode===1)s.toy=Math.floor(Math.random()*Toys.names.length);else s.rest=Math.floor(Math.random()*RESTS.length)}active=true;started=t;sessionStart=t;document.body.classList.remove('paused');if(newSession){stats=false;settings=false;$('settings').hidden=true;$('stats').hidden=true}if(s.mode===1&&!stats)currentBucket().toys++;if(s.mode===2&&!stats)currentBucket().rests++;render();save();clearInterval(interval);interval=setInterval(()=>{account();save();$('farewell').textContent=s.prefs.remind&&now()-sessionStart>=180000?'如果准备好了，就回到你的世界吧。':''},5000)}
function pause(){if(!active)return;account();active=false;s.lastExit=now();started=0;clearInterval(interval);Toys.stop();document.body.classList.add('paused');save()}
function duration(ms){const sec=Math.floor(ms/1000);return sec<60?sec+' 秒':Math.floor(sec/60)+' 分 '+sec%60+' 秒'}
function showStats(){account();stats=true;Toys.stop();$('stats').hidden=false;const t=C.totals(s,now()),sum=t.time.reduce((a,b)=>a+b,0);$('total').textContent=duration(sum);$('bars').replaceChildren();t.time.forEach((v,i)=>{let b=document.createElement('span');b.style.width=(sum?v/sum*100:0)+'%';b.style.background=['#a0af91','#c6af96','#a0b9ca'][i];$('bars').append(b)});$('records').replaceChildren();[['词间 · '+t.words+' 次释义',duration(t.time[0])],['游间',duration(t.time[1])],['息间',duration(t.time[2])]].forEach(([l,v])=>{let r=document.createElement('div'),a=document.createElement('span'),b=document.createElement('strong');a.textContent=l;b.textContent=v;r.append(a,b);$('records').append(r)})}
function back(){if(settings){settings=false;$('settings').hidden=true;showStats();return}stats=false;$('stats').hidden=true;started=now();render()}
$('wordTap').addEventListener('click',()=>{if(s.revealed)next();else{feedback();markWord();renderWord();save()}});
$('canvas').addEventListener('pointerdown',feedback);$('restTap').addEventListener('click',next);$('next').addEventListener('click',next);$('statsOpen').addEventListener('click',showStats);$('closeStats').addEventListener('click',back);
let rail=$('rail');function railAt(e){let b=rail.getBoundingClientRect();setMode(Math.max(0,Math.min(2,Math.floor((e.clientY-b.top)/b.height*3))))}
rail.addEventListener('pointerdown',e=>{railDrag=true;rail.setPointerCapture(e.pointerId);railAt(e)});rail.addEventListener('pointermove',e=>{if(railDrag)railAt(e)});rail.addEventListener('pointerup',()=>railDrag=false);rail.addEventListener('pointercancel',()=>railDrag=false);rail.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>setMode(Number(b.dataset.mode))));
let sx=0,sy=0;$('wordTap').addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});$('wordTap').addEventListener('touchend',e=>{if(Math.abs(e.changedTouches[0].clientY-sy)>45||Math.abs(e.changedTouches[0].clientX-sx)>45){e.preventDefault();next()}},{passive:false});
function ratioDisplay(){const sum=s.prefs.ratio.reduce((a,b)=>a+b,0);$('ratioBar').replaceChildren();s.prefs.ratio.forEach((v,i)=>{const x=document.createElement('span');x.style.background=['#a0af91','#c6af96','#a0b9ca'][i];x.style.width=(100*v/sum)+'%';$('ratioBar').append(x);$('ratioValue'+i).textContent=Math.round(100*v/sum)+'%';})}
function renderSettings(){
 $('packs').replaceChildren();
 for(const [id,label] of Object.entries(labels)){const l=document.createElement('label'),input=document.createElement('input');l.className='settingline';l.textContent=label+' · '+DICTIONARY.filter(w=>w.packs.includes(id)).length;input.type='checkbox';input.checked=s.prefs.packs.includes(id);input.addEventListener('change',()=>{const next=input.checked?[...s.prefs.packs,id]:s.prefs.packs.filter(x=>x!==id);if(!next.length){input.checked=true;$('settingsNotice').textContent='至少保留一个词库。';return}s.prefs.packs=next;rebuildPool();if(!pool.some(w=>w.id===s.wordId))chooseWord();save()});l.append(input);$('packs').append(l)}
 $('ratios').replaceChildren();['词间','游间','息间'].forEach((label,i)=>{const l=document.createElement('label'),r=document.createElement('input'),v=document.createElement('span');l.className='settingline';l.textContent=label;r.type='range';r.min=1;r.max=10;r.value=s.prefs.ratio[i];v.id='ratioValue'+i;r.addEventListener('input',()=>{s.prefs.ratio[i]=Number(r.value);ratioDisplay();save()});l.append(r,v);$('ratios').append(l)});ratioDisplay();
 document.querySelectorAll('[data-pref]').forEach(el=>{const k=el.dataset.pref;if(el.type==='checkbox')el.checked=s.prefs[k];else el.value=s.prefs[k]});
}
$('openSettings').addEventListener('click',()=>{settings=true;$('settings').hidden=false;$('settingsNotice').textContent='';renderSettings()});
$('settingsBack').addEventListener('click',back);
document.querySelectorAll('[data-pref]').forEach(el=>el.addEventListener('change',()=>{s.prefs[el.dataset.pref]=el.type==='checkbox'?el.checked:el.value;appearance();if(!s.prefs.remind)$('farewell').textContent='';save()}));
$('resetPrefs').addEventListener('click',()=>{if(!confirm('恢复默认偏好？个人记录不会删除。'))return;s.prefs=C.defaults();rebuildPool();if(!pool.some(w=>w.id===s.wordId))chooseWord();appearance();renderSettings();save();$('settingsNotice').textContent='已恢复默认偏好。'});
$('clearData').addEventListener('click',()=>{if(!confirm('清除全部个人使用与单词记录？此操作不可撤销。'))return;s.days={};s.seen={};s.history={};s.revealed=false;started=now();save();$('settingsNotice').textContent='个人记录已清除。'});
$('exportData').addEventListener('click',()=>{const data=JSON.stringify({schema:2,exportedAt:new Date().toISOString(),state:s},null,2);if(native)native.exportData(data);else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download='MOMENT-records.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}});
window.Moment={resume,pause,back,refresh:render,isStats:()=>stats||settings};
if(!native){resume(true);document.addEventListener('visibilitychange',()=>document.hidden?pause():resume(false));window.addEventListener('pagehide',pause)}
})();
